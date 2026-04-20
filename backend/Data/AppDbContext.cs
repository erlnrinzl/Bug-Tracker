using BugTracker.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BugTracker.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Bug> Bugs { get; set; } = null!;
        public DbSet<Comment> Comments { get; set; } = null!;
        public DbSet<Attachment> Attachments { get; set; } = null!;
        public DbSet<BugHistory> BugHistories { get; set; } = null!;
        public DbSet<Project> Projects { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Bug>()
                .HasOne(b => b.Reporter)
                .WithMany(u => u.ReportedBugs)
                .HasForeignKey(b => b.ReporterId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Bug>()
                .HasOne(b => b.Assignee)
                .WithMany(u => u.AssignedBugs)
                .HasForeignKey(b => b.AssigneeId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Bug>()
                .HasOne(b => b.DuplicateOf)
                .WithMany()
                .HasForeignKey(b => b.DuplicateOfId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Comment>()
                .HasOne(c => c.Author)
                .WithMany(u => u.Comments)
                .HasForeignKey(c => c.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<BugHistory>()
                .HasOne(h => h.ChangedBy)
                .WithMany()
                .HasForeignKey(h => h.ChangedById)
                .OnDelete(DeleteBehavior.Restrict);

            // Seed data
            modelBuilder.Entity<User>().HasData(
                new User { Id = 1, FullName = "System Admin", Email = "admin@bugtracker.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                    Role = UserRole.Admin, IsActive = true },
                new User { Id = 2, FullName = "Jane Triage", Email = "triage@bugtracker.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Triage@123"),
                    Role = UserRole.TriageEngineer, IsActive = true },
                new User { Id = 3, FullName = "John Developer", Email = "dev@bugtracker.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Dev@123"),
                    Role = UserRole.Developer, IsActive = true },
                new User { Id = 4, FullName = "Alice QA", Email = "qa@bugtracker.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("QA@123"),
                    Role = UserRole.QA, IsActive = true },
                new User { Id = 5, FullName = "Bob Reporter", Email = "reporter@bugtracker.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Reporter@123"),
                    Role = UserRole.Reporter, IsActive = true },
                new User { Id = 6, FullName = "Carol PM", Email = "pm@bugtracker.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("PM@123"),
                    Role = UserRole.ProjectManager, IsActive = true }
            );

            modelBuilder.Entity<Project>().HasData(
                new Project { Id = 1, Name = "BugTracker Platform", Key = "BTP", Description = "The bug tracker system itself", IsActive = true },
                new Project { Id = 2, Name = "Mobile App", Key = "MOBILE", Description = "iOS and Android apps", IsActive = true }
            );
        }
    }
}
