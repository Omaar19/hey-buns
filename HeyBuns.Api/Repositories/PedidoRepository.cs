using HeyBuns.Api.Data;
using HeyBuns.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HeyBuns.Api.Repositories;

public interface IPedidoRepository
{
    Task<Pedido?> ObtenerPorIdAsync(int id);
    Task<Pedido?> ObtenerPorCodigoAsync(string codigo);
    Task<List<Pedido>> ListarAsync(int? sucursalId, string? estado);
    Task CrearAsync(Pedido pedido);
    Task GuardarCambiosAsync();
}

public class PedidoRepository : IPedidoRepository
{
    private readonly AppDbContext _db;

    public PedidoRepository(AppDbContext db) => _db = db;

    // Trae el pedido junto con su sucursal, mesa y productos
    private IQueryable<Pedido> ConDatos() =>
        _db.Pedidos
            .Include(p => p.Sucursal)
            .Include(p => p.Mesa)
            .Include(p => p.Detalles)
            .ThenInclude(d => d.Producto);

    public Task<Pedido?> ObtenerPorIdAsync(int id) =>
        ConDatos().FirstOrDefaultAsync(p => p.Id == id);

    public Task<Pedido?> ObtenerPorCodigoAsync(string codigo) =>
        ConDatos().FirstOrDefaultAsync(p => p.CodigoSeguimiento == codigo);

    public async Task<List<Pedido>> ListarAsync(int? sucursalId, string? estado)
    {
        var consulta = ConDatos();
        if (sucursalId.HasValue)
            consulta = consulta.Where(p => p.SucursalId == sucursalId.Value);
        if (!string.IsNullOrWhiteSpace(estado))
            consulta = consulta.Where(p => p.Estado == estado);

        // Los más viejos primero, así se atienden en orden
        return await consulta.OrderBy(p => p.FechaCreacion).ToListAsync();
    }

    public async Task CrearAsync(Pedido pedido)
    {
        _db.Pedidos.Add(pedido);
        await _db.SaveChangesAsync();
    }

    public Task GuardarCambiosAsync() => _db.SaveChangesAsync();
}
