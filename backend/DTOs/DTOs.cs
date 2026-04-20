using System;
using System.Collections.Generic;
using BugTracker.API.Models;

namespace BugTracker.API.DTOs
{
    // Auth DTOs
    public class LoginDto
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class RegisterDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public UserRole Role { get; set; } = UserRole.Reporter;
    }

    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public UserDto User { get; set; } = null!;
    }

    // User DTOs
    public class UserDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public UserRole Role { get; set; }
        public bool IsActive { get; set; }
        public string? AvatarUrl { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class UpdateUserDto
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public UserRole? Role { get; set; }
        public bool? IsActive { get; set; }
    }

    // Bug DTOs
    public class CreateBugDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? StepsToReproduce { get; set; }
        public string? ExpectedBehavior { get; set; }
        public string? ActualBehavior { get; set; }
        public string? Environment { get; set; }
        public string? Version { get; set; }
        public string? Tags { get; set; }
    }

    public class UpdateBugDto
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public string? StepsToReproduce { get; set; }
        public string? ExpectedBehavior { get; set; }
        public string? ActualBehavior { get; set; }
        public string? Environment { get; set; }
        public BugStatus? Status { get; set; }
        public Severity? Severity { get; set; }
        public Priority? Priority { get; set; }
        public int? AssigneeId { get; set; }
        public int? DuplicateOfId { get; set; }
        public string? LinkedCommit { get; set; }
        public string? Version { get; set; }
        public string? Tags { get; set; }
    }

    public class BugDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? StepsToReproduce { get; set; }
        public string? ExpectedBehavior { get; set; }
        public string? ActualBehavior { get; set; }
        public string? Environment { get; set; }
        public BugStatus Status { get; set; }
        public Severity? Severity { get; set; }
        public Priority? Priority { get; set; }
        public string? Version { get; set; }
        public string? Tags { get; set; }
        public string? LinkedCommit { get; set; }
        public UserDto? Reporter { get; set; }
        public UserDto? Assignee { get; set; }
        public int? DuplicateOfId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public int CommentCount { get; set; }
        public int AttachmentCount { get; set; }
    }

    public class BugDetailDto : BugDto
    {
        public List<CommentDto> Comments { get; set; } = new();
        public List<AttachmentDto> Attachments { get; set; } = new();
        public List<BugHistoryDto> History { get; set; } = new();
    }

    // Comment DTOs
    public class CreateCommentDto
    {
        public string Content { get; set; } = string.Empty;
        public bool IsInternal { get; set; } = false;
    }

    public class CommentDto
    {
        public int Id { get; set; }
        public string Content { get; set; } = string.Empty;
        public UserDto? Author { get; set; }
        public bool IsInternal { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    // Attachment DTOs
    public class AttachmentDto
    {
        public int Id { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string FilePath { get; set; } = string.Empty;
        public string? ContentType { get; set; }
        public long FileSize { get; set; }
        public UserDto? UploadedBy { get; set; }
        public DateTime UploadedAt { get; set; }
    }

    // History DTOs
    public class BugHistoryDto
    {
        public int Id { get; set; }
        public string FieldChanged { get; set; } = string.Empty;
        public string? OldValue { get; set; }
        public string? NewValue { get; set; }
        public UserDto? ChangedBy { get; set; }
        public DateTime ChangedAt { get; set; }
    }

    // Dashboard DTOs
    public class DashboardStatsDto
    {
        public int TotalBugs { get; set; }
        public int OpenBugs { get; set; }
        public int InProgressBugs { get; set; }
        public int ResolvedBugs { get; set; }
        public int CriticalBugs { get; set; }
        public int MyAssignedBugs { get; set; }
        public double AverageResolutionHours { get; set; }
        public List<BugStatusCount> StatusBreakdown { get; set; } = new();
        public List<BugSeverityCount> SeverityBreakdown { get; set; } = new();
        public List<BugDto> RecentBugs { get; set; } = new();
    }

    public class BugStatusCount
    {
        public string Status { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    public class BugSeverityCount
    {
        public string Severity { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    // Pagination
    public class PagedResult<T>
    {
        public List<T> Items { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages => (int)Math.Ceiling((double)TotalCount / PageSize);
    }

    public class BugFilterDto
    {
        public string? Search { get; set; }
        public BugStatus? Status { get; set; }
        public Severity? Severity { get; set; }
        public Priority? Priority { get; set; }
        public int? AssigneeId { get; set; }
        public int? ReporterId { get; set; }
        public string? Tags { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public string SortBy { get; set; } = "CreatedAt";
        public bool SortDesc { get; set; } = true;
    }
}
