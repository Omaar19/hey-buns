using HeyBuns.Api.Data;
using HeyBuns.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HeyBuns.Api.Repositories;

public interface IMesaRepository
{
    Task<Mesa?> ObtenerAsync(int sucursalId, int numero);
}

public class MesaRepository : IMesaRepository
{
    private readonly AppDbContext _db;

    public MesaRepository(AppDbContext db) => _db = db;

    public Task<Mesa?> ObtenerAsync(int sucursalId, int numero) =>
        _db.Mesas.FirstOrDefaultAsync(m => m.SucursalId == sucursalId && m.Numero == numero);
}
