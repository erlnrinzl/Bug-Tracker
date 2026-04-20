using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace BugTracker.API.Models
{
    public enum UserRole
    {
        Reporter,
        TriageEngineer,
        Developer,
        QA,
        ProjectManager,
        Admin
    }

    public enum BugStatus
    {
        New,
        Triaged,
        InProgress,
        Fixed,
        ReadyForQA,
        Reopened,
        Closed,
        Duplicate,
        Invalid
    }

    public enum Severity
    {
        Critical,
        Major,
        Minor,
        Trivial
    }

    public enum Priority
    {
        Urgent,
        High,
        Medium,
        Low
    }

    public class User
    {
        public int Id { get; set; }
        [Required, MaxLength(100)]
        public string FullName { get; set; } = string.Empty;
        [Required, MaxLength(200)]
        public string Email { get; set; } = string.Empty;
        [Required]
        public string PasswordHash { get; set; } = string.Empty;
        public UserRole Role { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public string? AvatarUrl { get; set; }
        public ICollection<Bug> ReportedBugs { get; set; } = new List<Bug>();
        public ICollection<Bug> AssignedBugs { get; set; } = new List<Bug>();
        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
    }

    public class Bug
    {
        public int Id { get; set; }
        [Required, MaxLength(300)]
        public string Title { get; set; } = string.Empty;
        [Required]
        public string Description { get; set; } = string.Empty;
        public string? StepsToReproduce { get; set; }
        public string? ExpectedBehavior { get; set; }
        public string? ActualBehavior { get; set; }
        public string? Environment { get; set; }
        public BugStatus Status { get; set; } = BugStatus.New;
        public Severity? Severity { get; set; }
        public Priority? Priority { get; set; }
        public string? Version { get; set; }
        public int ReporterId { get; set; }
        public User? Reporter { get; set; }
        public int? AssigneeId { get; set; }
        public User? Assignee { get; set; }
        public int? DuplicateOfId { get; set; }
        public Bug? DuplicateOf { get; set; }
        public string? LinkedCommit { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ResolvedAt { get; set; }
        public string? Tags { get; set; }
        public ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();
        public ICollection<BugHistory> History { get; set; } = new List<BugHistory>();
    }

    public class Comment
    {
        public int Id { get; set; }
        [Required]
        public string Content { get; set; } = string.Empty;
        public int BugId { get; set; }
        public Bug? Bug { get; set; }
        public int AuthorId { get; set; }
        public User? Author { get; set; }
        public bool IsInternal { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }

    public class Attachment
    {
        public int Id { get; set; }
        [Required]
        public string FileName { get; set; } = string.Empty;
        [Required]
        public string FilePath { get; set; } = string.Empty;
        public string? ContentType { get; set; }
        public long FileSize { get; set; }
        public int BugId { get; set; }
        public Bug? Bug { get; set; }
        public int UploadedById { get; set; }
        public User? UploadedBy { get; set; }
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    }

    public class BugHistory
    {
        public int Id { get; set; }
        public int BugId { get; set; }
        public Bug? Bug { get; set; }
        public int ChangedById { get; set; }
        public User? ChangedBy { get; set; }
        [Required]
        public string FieldChanged { get; set; } = string.Empty;
        public string? OldValue { get; set; }
        public string? NewValue { get; set; }
        public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
    }

    public class Project
    {
        public int Id { get; set; }
        [Required, MaxLength(200)]
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? Key { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
