using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZeroFrame.Application.DTOS.Usuario;
using ZeroFrame.Domain.Entidades;
using ZeroFrame.Infra.Data.Context;

namespace ZeroFrame.API.Controllers;

[ApiController]
[Authorize(Roles = "Administrador")]
[Route("api/admin/usuarios")]
public class AdministradoresController(ApplicationDbContext banco) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Criar(UsuarioPostDto dados, CancellationToken cancellationToken)
    {
        var email = dados.Email.Trim().ToLowerInvariant();
        if (await banco.Usuarios.AnyAsync(u => u.Email == email, cancellationToken))
            return Conflict(new { mensagem = "Este e-mail já está cadastrado." });
        var usuario = new Usuario { Nome = dados.Nome.Trim(), Email = email,
            Senha = BCrypt.Net.BCrypt.HashPassword(dados.Senha), Telefone = dados.Telefone ?? "",
            Perfil = "Administrador", Ativo = true };
        banco.Usuarios.Add(usuario);
        await banco.SaveChangesAsync(cancellationToken);
        return Created($"/api/usuarios/{usuario.Id}", new { usuario.Id, usuario.Nome, usuario.Email, usuario.Perfil });
    }
}
