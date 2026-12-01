using System.Security.Claims;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZeroFrame.Infra.Data.Context;

namespace ZeroFrame.API.Controllers;

[ApiController]
[Authorize(Roles = "Administrador")]
public class AcessoPainelController(ApplicationDbContext banco) : ControllerBase
{
    // Transfere a sessão autenticada do app ao painel, sem colocar o JWT na URL.
    [HttpGet("api/admin/acesso-painel")]
    public async Task<IActionResult> Abrir(CancellationToken cancellationToken)
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var usuario = await banco.Usuarios.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        if (usuario is null || !usuario.Ativo || usuario.Perfil != "Administrador") return Forbid();
        var token = Request.Headers.Authorization.ToString()["Bearer ".Length..];
        var dados = JsonSerializer.Serialize(new { id = usuario.Id, nome = usuario.Nome,
            email = usuario.Email, telefone = usuario.Telefone, perfil = usuario.Perfil });
        var nonce = Convert.ToBase64String(RandomNumberGenerator.GetBytes(24));
        Response.Headers.CacheControl = "no-store";
        Response.Headers["Referrer-Policy"] = "no-referrer";
        Response.Headers["Content-Security-Policy"] = $"default-src 'none'; script-src 'nonce-{nonce}'; base-uri 'none'; frame-ancestors 'none'";
        return Content($$"""
            <!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Zero Frame Admin</title>
            <body><p>Abrindo painel administrativo...</p><script nonce="{{nonce}}">
            localStorage.setItem('zf_token', {{JsonSerializer.Serialize(token)}});
            localStorage.setItem('zf_usuario', JSON.stringify({{dados}}));
            location.replace('/desktop/pages/admin/admin.html');
            </script></body></html>
            """, "text/html; charset=utf-8");
    }
}
