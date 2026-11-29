using System.Security.Claims;
using HeyBuns.Api.DTOs;
using HeyBuns.Api.Models;
using HeyBuns.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HeyBuns.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PedidosController : ControllerBase
{
    private readonly IPedidoService _pedidos;

    public PedidosController(IPedidoService pedidos) => _pedidos = pedidos;

    private string RolActual => User.FindFirstValue(ClaimTypes.Role) ?? "";

    private int? SucursalActual =>
        int.TryParse(User.FindFirstValue("SucursalId"), out var id) ? id : null;

    // ---------- Cliente (sin sesión)

    [HttpPost]
    [AllowAnonymous]
    public async Task<IActionResult> Crear(PedidoCrearDto dto)
    {
        var creado = await _pedidos.CrearAsync(dto);
        return Created($"/api/pedidos/seguimiento/{creado.CodigoSeguimiento}", creado);
    }

    [HttpGet("seguimiento/{codigo}")]
    [AllowAnonymous]
    public async Task<IActionResult> Seguimiento(string codigo) =>
        Ok(await _pedidos.ObtenerPorCodigoAsync(codigo));

    [HttpPut("seguimiento/{codigo}/cancelar")]
    [AllowAnonymous]
    public async Task<IActionResult> Cancelar(string codigo) =>
        Ok(await _pedidos.CancelarAsync(codigo));

    // ---------- Personal

    [HttpGet]
    [Authorize(Roles = Roles.Cocinero + "," + Roles.Mesero + "," + Roles.Admin)]
    public async Task<IActionResult> Listar([FromQuery] int? sucursalId, [FromQuery] string? estado) =>
        Ok(await _pedidos.ListarAsync(RolActual, SucursalActual, sucursalId, estado));

    [HttpPut("{id:int}/listo")]
    [Authorize(Roles = Roles.Cocinero + "," + Roles.Admin)]
    public async Task<IActionResult> MarcarListo(int id) =>
        Ok(await _pedidos.MarcarListoAsync(id, RolActual, SucursalActual));

    [HttpPut("{id:int}/completar")]
    [Authorize(Roles = Roles.Mesero + "," + Roles.Admin)]
    public async Task<IActionResult> Completar(int id) =>
        Ok(await _pedidos.CompletarAsync(id, RolActual, SucursalActual));
}
