using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BugTracker.API.Data;
using BugTracker.API.DTOs;
using BugTracker.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BugTracker.API.Services
{
    public interface IBugService
    {
        Task<PagedResult<BugDto>> GetBugsAsync(BugFilterDto filter);
        Task<BugDetailDto?> GetBugByIdAsync(int id);
        Task<BugDto> CreateBugAsync(CreateBugDto dto, int reporterId);
        Task<BugDto?> UpdateBugAsync(int id, UpdateBugDto dto, int userId);
        Task<bool> DeleteBugAsync(int id, int userId, string role);
        Task<CommentDto> AddCommentAsync(int bugId, CreateCommentDto dto, int authorId);
        Task<DashboardStatsDto> GetDashboardStatsAsync(int userId, string role);
        Task<List<UserDto>> GetAssignableUsersAsync();
    }

    public class BugService : IBugService
    {
        private readonly AppDbContext _db;

        public BugService(AppDbContext db) => _db = db;

        public async Task<PagedResult<BugDto>> GetBugsAsync(BugFilterDto filter)
        {
            var query = _db.Bugs
                .Include(b => b.Reporter)
                .Include(b => b.Assignee)
                .AsQueryable();

            if (!string.IsNullOrEmpty(filter.Search))
                query = query.Where(b => b.Title.Contains(filter.Search) || b.Description.Contains(filter.Search));

            if (filter.Status.HasValue)
                query = query.Where(b => b.Status == filter.Status.Value);

            if (filter.Severity.HasValue)
                query = query.Where(b => b.Severity == filter.Severity.Value);

            if (filter.Priority.HasValue)
                query = query.Where(b => b.Priority == filter.Priority.Value);

            if (filter.AssigneeId.HasValue)
                query = query.Where(b => b.AssigneeId == filter.AssigneeId.Value);

            if (filter.ReporterId.HasValue)
                query = query.Where(b => b.ReporterId == filter.ReporterId.Value);

            if (!string.IsNullOrEmpty(filter.Tags))
                query = query.Where(b => b.Tags != null && b.Tags.Contains(filter.Tags));

            var total = await query.CountAsync();

            query = filter.SortBy switch
            {
                "Title" => filter.SortDesc ? query.OrderByDescending(b => b.Title) : query.OrderBy(b => b.Title),
                "Status" => filter.SortDesc ? query.OrderByDescending(b => b.Status) : query.OrderBy(b => b.Status),
                "Priority" => filter.SortDesc ? query.OrderByDescending(b => b.Priority) : query.OrderBy(b => b.Priority),
                "Severity" => filter.SortDesc ? query.OrderByDescending(b => b.Severity) : query.OrderBy(b => b.Severity),
                _ => filter.SortDesc ? query.OrderByDescending(b => b.CreatedAt) : query.OrderBy(b => b.CreatedAt)
            };

            var bugs = await query
                .Skip((filter.Page - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .Select(b => MapToBugDto(b))
                .ToListAsync();

            return new PagedResult<BugDto>
            {
                Items = bugs,
                TotalCount = total,
                Page = filter.Page,
                PageSize = filter.PageSize
            };
        }

        public async Task<BugDetailDto?> GetBugByIdAsync(int id)
        {
            var bug = await _db.Bugs
                .Include(b => b.Reporter)
                .Include(b => b.Assignee)
                .Include(b => b.Comments).ThenInclude(c => c.Author)
                .Include(b => b.Attachments).ThenInclude(a => a.UploadedBy)
                .Include(b => b.History).ThenInclude(h => h.ChangedBy)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (bug == null) return null;

            var dto = new BugDetailDto
            {
                Id = bug.Id,
                Title = bug.Title,
                Description = bug.Description,
                StepsToReproduce = bug.StepsToReproduce,
                ExpectedBehavior = bug.ExpectedBehavior,
                ActualBehavior = bug.ActualBehavior,
                Environment = bug.Environment,
                Status = bug.Status,
                Severity = bug.Severity,
                Priority = bug.Priority,
                Version = bug.Version,
                Tags = bug.Tags,
                LinkedCommit = bug.LinkedCommit,
                DuplicateOfId = bug.DuplicateOfId,
                Reporter = MapToUserDto(bug.Reporter),
                Assignee = MapToUserDto(bug.Assignee),
                CreatedAt = bug.CreatedAt,
                UpdatedAt = bug.UpdatedAt,
                ResolvedAt = bug.ResolvedAt,
                CommentCount = bug.Comments.Count,
                AttachmentCount = bug.Attachments.Count,
                Comments = bug.Comments.Select(c => new CommentDto
                {
                    Id = c.Id,
                    Content = c.Content,
                    IsInternal = c.IsInternal,
                    Author = MapToUserDto(c.Author),
                    CreatedAt = c.CreatedAt,
                    UpdatedAt = c.UpdatedAt
                }).OrderBy(c => c.CreatedAt).ToList(),
                Attachments = bug.Attachments.Select(a => new AttachmentDto
                {
                    Id = a.Id,
                    FileName = a.FileName,
                    FilePath = a.FilePath,
                    ContentType = a.ContentType,
                    FileSize = a.FileSize,
                    UploadedBy = MapToUserDto(a.UploadedBy),
                    UploadedAt = a.UploadedAt
                }).ToList(),
                History = bug.History.Select(h => new BugHistoryDto
                {
                    Id = h.Id,
                    FieldChanged = h.FieldChanged,
                    OldValue = h.OldValue,
                    NewValue = h.NewValue,
                    ChangedBy = MapToUserDto(h.ChangedBy),
                    ChangedAt = h.ChangedAt
                }).OrderByDescending(h => h.ChangedAt).ToList()
            };

            return dto;
        }

        public async Task<BugDto> CreateBugAsync(CreateBugDto dto, int reporterId)
        {
            var bug = new Bug
            {
                Title = dto.Title,
                Description = dto.Description,
                StepsToReproduce = dto.StepsToReproduce,
                ExpectedBehavior = dto.ExpectedBehavior,
                ActualBehavior = dto.ActualBehavior,
                Environment = dto.Environment,
                Version = dto.Version,
                Tags = dto.Tags,
                ReporterId = reporterId,
                Status = BugStatus.New
            };

            _db.Bugs.Add(bug);
            await _db.SaveChangesAsync();

            return await _db.Bugs
                .Include(b => b.Reporter)
                .Include(b => b.Assignee)
                .Where(b => b.Id == bug.Id)
                .Select(b => MapToBugDto(b))
                .FirstAsync();
        }

        public async Task<BugDto?> UpdateBugAsync(int id, UpdateBugDto dto, int userId)
        {
            var bug = await _db.Bugs
                .Include(b => b.Reporter)
                .Include(b => b.Assignee)
                .FirstOrDefaultAsync(b => b.Id == id);

            if (bug == null) return null;

            var histories = new List<BugHistory>();

            void Track(string field, string? oldVal, string? newVal)
            {
                if (oldVal != newVal)
                    histories.Add(new BugHistory { BugId = id, ChangedById = userId, FieldChanged = field, OldValue = oldVal, NewValue = newVal });
            }

            if (dto.Title != null) { Track("Title", bug.Title, dto.Title); bug.Title = dto.Title; }
            if (dto.Description != null) { Track("Description", "...", "..."); bug.Description = dto.Description; }
            if (dto.StepsToReproduce != null) { bug.StepsToReproduce = dto.StepsToReproduce; }
            if (dto.ExpectedBehavior != null) { bug.ExpectedBehavior = dto.ExpectedBehavior; }
            if (dto.ActualBehavior != null) { bug.ActualBehavior = dto.ActualBehavior; }
            if (dto.Environment != null) { bug.Environment = dto.Environment; }
            if (dto.Status.HasValue)
            {
                Track("Status", bug.Status.ToString(), dto.Status.Value.ToString());
                bug.Status = dto.Status.Value;
                if (dto.Status.Value is BugStatus.Fixed or BugStatus.Closed or BugStatus.Invalid)
                    bug.ResolvedAt = DateTime.UtcNow;
            }
            if (dto.Severity.HasValue) { Track("Severity", bug.Severity?.ToString(), dto.Severity.Value.ToString()); bug.Severity = dto.Severity.Value; }
            if (dto.Priority.HasValue) { Track("Priority", bug.Priority?.ToString(), dto.Priority.Value.ToString()); bug.Priority = dto.Priority.Value; }
            if (dto.AssigneeId.HasValue) { Track("Assignee", bug.AssigneeId?.ToString(), dto.AssigneeId.Value.ToString()); bug.AssigneeId = dto.AssigneeId.Value == 0 ? null : dto.AssigneeId.Value; }
            if (dto.DuplicateOfId.HasValue) { bug.DuplicateOfId = dto.DuplicateOfId.Value == 0 ? null : dto.DuplicateOfId.Value; }
            if (dto.LinkedCommit != null) { Track("LinkedCommit", bug.LinkedCommit, dto.LinkedCommit); bug.LinkedCommit = dto.LinkedCommit; }
            if (dto.Version != null) { bug.Version = dto.Version; }
            if (dto.Tags != null) { bug.Tags = dto.Tags; }

            bug.UpdatedAt = DateTime.UtcNow;

            if (histories.Count > 0) _db.BugHistories.AddRange(histories);

            await _db.SaveChangesAsync();

            return MapToBugDto(bug);
        }

        public async Task<bool> DeleteBugAsync(int id, int userId, string role)
        {
            var bug = await _db.Bugs.FindAsync(id);
            if (bug == null) return false;
            if (role != "Admin" && bug.ReporterId != userId) return false;

            _db.Bugs.Remove(bug);
            await _db.SaveChangesAsync();
            return true;
        }

        public async Task<CommentDto> AddCommentAsync(int bugId, CreateCommentDto dto, int authorId)
        {
            var comment = new Comment
            {
                BugId = bugId,
                Content = dto.Content,
                IsInternal = dto.IsInternal,
                AuthorId = authorId
            };

            _db.Comments.Add(comment);
            await _db.SaveChangesAsync();

            var saved = await _db.Comments.Include(c => c.Author).FirstAsync(c => c.Id == comment.Id);
            return new CommentDto
            {
                Id = saved.Id,
                Content = saved.Content,
                IsInternal = saved.IsInternal,
                Author = MapToUserDto(saved.Author),
                CreatedAt = saved.CreatedAt
            };
        }

        public async Task<DashboardStatsDto> GetDashboardStatsAsync(int userId, string role)
        {
            var bugs = _db.Bugs.AsQueryable();

            var total = await bugs.CountAsync();
            var open = await bugs.CountAsync(b => b.Status == BugStatus.New || b.Status == BugStatus.Triaged || b.Status == BugStatus.Reopened);
            var inProgress = await bugs.CountAsync(b => b.Status == BugStatus.InProgress);
            var resolved = await bugs.CountAsync(b => b.Status == BugStatus.Fixed || b.Status == BugStatus.Closed);
            var critical = await bugs.CountAsync(b => b.Severity == Severity.Critical && b.Status != BugStatus.Closed);
            var myAssigned = await bugs.CountAsync(b => b.AssigneeId == userId);

            var resolvedWithTime = await bugs
                .Where(b => b.ResolvedAt != null)
                .Select(b => EF.Functions.DateDiffHour(b.CreatedAt, b.ResolvedAt!.Value))
                .ToListAsync();

            double avgResolution = resolvedWithTime.Count > 0 ? resolvedWithTime.Average() : 0;

            var statusBreakdown = await bugs
                .GroupBy(b => b.Status)
                .Select(g => new BugStatusCount { Status = g.Key.ToString(), Count = g.Count() })
                .ToListAsync();

            var severityBreakdown = await bugs
                .Where(b => b.Severity != null)
                .GroupBy(b => b.Severity)
                .Select(g => new BugSeverityCount { Severity = g.Key.ToString()!, Count = g.Count() })
                .ToListAsync();

            var recentBugs = await bugs
                .Include(b => b.Reporter).Include(b => b.Assignee)
                .OrderByDescending(b => b.CreatedAt)
                .Take(10)
                .Select(b => MapToBugDto(b))
                .ToListAsync();

            return new DashboardStatsDto
            {
                TotalBugs = total,
                OpenBugs = open,
                InProgressBugs = inProgress,
                ResolvedBugs = resolved,
                CriticalBugs = critical,
                MyAssignedBugs = myAssigned,
                AverageResolutionHours = avgResolution,
                StatusBreakdown = statusBreakdown,
                SeverityBreakdown = severityBreakdown,
                RecentBugs = recentBugs
            };
        }

        public async Task<List<UserDto>> GetAssignableUsersAsync()
        {
            return await _db.Users
                .Where(u => u.IsActive && (u.Role == UserRole.Developer || u.Role == UserRole.QA || u.Role == UserRole.TriageEngineer))
                .Select(u => new UserDto { Id = u.Id, FullName = u.FullName, Email = u.Email, Role = u.Role, IsActive = u.IsActive })
                .ToListAsync();
        }

        private static BugDto MapToBugDto(Bug b) => new()
        {
            Id = b.Id, Title = b.Title, Description = b.Description,
            StepsToReproduce = b.StepsToReproduce, ExpectedBehavior = b.ExpectedBehavior,
            ActualBehavior = b.ActualBehavior, Environment = b.Environment,
            Status = b.Status, Severity = b.Severity, Priority = b.Priority,
            Version = b.Version, Tags = b.Tags, LinkedCommit = b.LinkedCommit,
            DuplicateOfId = b.DuplicateOfId,
            Reporter = MapToUserDto(b.Reporter), Assignee = MapToUserDto(b.Assignee),
            CreatedAt = b.CreatedAt, UpdatedAt = b.UpdatedAt, ResolvedAt = b.ResolvedAt,
            CommentCount = b.Comments?.Count ?? 0, AttachmentCount = b.Attachments?.Count ?? 0
        };

        private static UserDto? MapToUserDto(User? u) => u == null ? null : new UserDto
        {
            Id = u.Id, FullName = u.FullName, Email = u.Email,
            Role = u.Role, IsActive = u.IsActive, AvatarUrl = u.AvatarUrl, CreatedAt = u.CreatedAt
        };
    }
}
