using System;
using System.IO;
using System.Security.Claims;
using System.Threading.Tasks;
using BugTracker.API.Data;
using BugTracker.API.DTOs;
using BugTracker.API.Models;
using BugTracker.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BugTracker.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BugsController : ControllerBase
    {
        private readonly IBugService _bugService;
        private readonly AppDbContext _db;

        public BugsController(IBugService bugService, AppDbContext db)
        {
            _bugService = bugService;
            _db = db;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        private string GetUserRole() => User.FindFirstValue(ClaimTypes.Role)!;

        [HttpGet]
        public async Task<IActionResult> GetBugs([FromQuery] BugFilterDto filter)
        {
            var result = await _bugService.GetBugsAsync(filter);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetBug(int id)
        {
            var bug = await _bugService.GetBugByIdAsync(id);
            if (bug == null) return NotFound();
            return Ok(bug);
        }

        [HttpPost]
        public async Task<IActionResult> CreateBug([FromBody] CreateBugDto dto)
        {
            var bug = await _bugService.CreateBugAsync(dto, GetUserId());
            return CreatedAtAction(nameof(GetBug), new { id = bug.Id }, bug);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBug(int id, [FromBody] UpdateBugDto dto)
        {
            var bug = await _bugService.UpdateBugAsync(id, dto, GetUserId());
            if (bug == null) return NotFound();
            return Ok(bug);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBug(int id)
        {
            var success = await _bugService.DeleteBugAsync(id, GetUserId(), GetUserRole());
            if (!success) return Forbid();
            return NoContent();
        }

        [HttpPost("{id}/comments")]
        public async Task<IActionResult> AddComment(int id, [FromBody] CreateCommentDto dto)
        {
            var comment = await _bugService.AddCommentAsync(id, dto, GetUserId());
            return Ok(comment);
        }

        [HttpPost("{id}/attachments")]
        public async Task<IActionResult> UploadAttachment(int id, IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file provided");

            var uploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "uploads");
            Directory.CreateDirectory(uploadsDir);

            var fileName = $"{Guid.NewGuid()}_{file.FileName}";
            var filePath = Path.Combine(uploadsDir, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
                await file.CopyToAsync(stream);

            var attachment = new Attachment
            {
                BugId = id,
                FileName = file.FileName,
                FilePath = $"/uploads/{fileName}",
                ContentType = file.ContentType,
                FileSize = file.Length,
                UploadedById = GetUserId()
            };

            _db.Attachments.Add(attachment);
            await _db.SaveChangesAsync();

            return Ok(new AttachmentDto
            {
                Id = attachment.Id,
                FileName = attachment.FileName,
                FilePath = attachment.FilePath,
                ContentType = attachment.ContentType,
                FileSize = attachment.FileSize,
                UploadedAt = attachment.UploadedAt
            });
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard()
        {
            var stats = await _bugService.GetDashboardStatsAsync(GetUserId(), GetUserRole());
            return Ok(stats);
        }

        [HttpGet("assignable-users")]
        public async Task<IActionResult> GetAssignableUsers()
        {
            var users = await _bugService.GetAssignableUsersAsync();
            return Ok(users);
        }
    }
}
