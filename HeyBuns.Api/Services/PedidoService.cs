using HeyBuns.Api.DTOs;
using HeyBuns.Api.Exceptions;
using HeyBuns.Api.Models;
using HeyBuns.Api.Repositories;

namespace HeyBuns.Api.Services;

public interface IPedidoService
{
    Task<PedidoRespuestaDto> CrearAsync(PedidoCrearDto dto);
    Task<PedidoRespuestaDto> ObtenerPorCodigoAsync(string codigo);
    Task<PedidoRespuestaDto> CancelarAsync(string codigo);
    Task<List<PedidoRespuestaDto>> ListarAsync(string rol, int? sucursalDelEmpleado, int? sucursalId, string? estado);
    Task<PedidoRespuestaDto> MarcarListoAsync(int id, string rol, int? sucursalDelEmpleado);
    Task<PedidoRespuestaDto> CompletarAsync(int id, string rol, int? sucursalDelEmpleado);
}

public class PedidoService : IPedidoService
{
    private readonly IPedidoRepository _pedidos;
    private readonly IProductoRepository _productos;
    private readonly ISucursalRepository _sucursales;
    private readonly IMesaRepository _mesas;

    public PedidoService(IPedidoRepository pedidos, IProductoRepository productos,
        ISucursalRepository sucursales, IMesaRepository mesas)
    {
        _pedidos = pedidos;
        _productos = productos;
        _sucursales = sucursales;
        _mesas = mesas;
    }

    // ---------- Cliente (sin cuenta)

    public async Task<PedidoRespuestaDto> CrearAsync(PedidoCrearDto dto)
    {
        if (dto.Tipo != Tipos.Local && dto.Tipo != Tipos.Domicilio)
            throw new ReglaNegocioException("El tipo de pedido debe ser Local o Domicilio");

        if (!await _sucursales.ExisteAsync(dto.SucursalId))
            throw new ReglaNegocioException("La sucursal no existe");

        if (dto.Detalles == null || dto.Detalles.Count == 0)
            throw new ReglaNegocioException("El pedido debe tener al menos un producto");

        var pedido = new Pedido
        {
            SucursalId = dto.SucursalId,
            Tipo = dto.Tipo,
            NombreCliente = dto.NombreCliente.Trim(),
            Notas = dto.Notas?.Trim(),
            CodigoSeguimiento = Guid.NewGuid().ToString("N"),
            Estado = Estados.Pendiente,
            FechaCreacion = DateTime.Now
        };

        if (dto.Tipo == Tipos.Local)
        {
            if (!dto.MesaNumero.HasValue)
                throw new ReglaNegocioException("Falta el número de mesa");

            var mesa = await _mesas.ObtenerAsync(dto.SucursalId, dto.MesaNumero.Value)
                ?? throw new ReglaNegocioException("La mesa no existe en esa sucursal");
            pedido.MesaId = mesa.Id;
        }
        else
        {
            if (string.IsNullOrWhiteSpace(dto.Telefono) || string.IsNullOrWhiteSpace(dto.Direccion))
                throw new ReglaNegocioException("Para pedir a domicilio se necesita teléfono y dirección");

            pedido.Telefono = dto.Telefono.Trim();
            pedido.Direccion = dto.Direccion.Trim();
        }

        // El total se calcula aquí con los precios de la base de datos, no con lo que mande la app
        decimal total = 0;
        foreach (var item in dto.Detalles)
        {
            var producto = await _productos.ObtenerPorIdAsync(item.ProductoId)
                ?? throw new ReglaNegocioException($"El producto {item.ProductoId} no existe");

            if (!producto.Disponible)
                throw new ReglaNegocioException($"{producto.Nombre} no está disponible");

            pedido.Detalles.Add(new DetallePedido
            {
                ProductoId = producto.Id,
                Cantidad = item.Cantidad,
                PrecioUnitario = producto.Precio
            });
            total += producto.Precio * item.Cantidad;
        }
        pedido.Total = total;

        await _pedidos.CrearAsync(pedido);

        var creado = await _pedidos.ObtenerPorIdAsync(pedido.Id)
            ?? throw new NoEncontradoException("No se pudo leer el pedido creado");
        return Mapear(creado, true);
    }

    public async Task<PedidoRespuestaDto> ObtenerPorCodigoAsync(string codigo)
    {
        var pedido = await _pedidos.ObtenerPorCodigoAsync(codigo)
            ?? throw new NoEncontradoException("No se encontró el pedido");
        return Mapear(pedido, true);
    }

    public async Task<PedidoRespuestaDto> CancelarAsync(string codigo)
    {
        var pedido = await _pedidos.ObtenerPorCodigoAsync(codigo)
            ?? throw new NoEncontradoException("No se encontró el pedido");

        if (pedido.Estado != Estados.Pendiente)
            throw new ReglaNegocioException($"Ya no se puede cancelar, el pedido está {pedido.Estado.ToLower()}");

        pedido.Estado = Estados.Cancelado;
        await _pedidos.GuardarCambiosAsync();
        return Mapear(pedido, true);
    }

    // ---------- Personal

    public async Task<List<PedidoRespuestaDto>> ListarAsync(string rol, int? sucursalDelEmpleado, int? sucursalId, string? estado)
    {
        if (rol != Roles.Admin)
        {
            if (!sucursalDelEmpleado.HasValue)
                throw new ReglaNegocioException("Tu cuenta no tiene sucursal asignada");

            // El cocinero solo ve lo pendiente y el mesero solo lo listo, siempre de su sucursal
            sucursalId = sucursalDelEmpleado;
            estado = rol == Roles.Cocinero ? Estados.Pendiente : Estados.Listo;
        }

        var lista = await _pedidos.ListarAsync(sucursalId, estado);
        return lista.Select(p => Mapear(p, false)).ToList();
    }

    public async Task<PedidoRespuestaDto> MarcarListoAsync(int id, string rol, int? sucursalDelEmpleado)
    {
        var pedido = await ObtenerDeSucursalAsync(id, rol, sucursalDelEmpleado);

        if (pedido.Estado != Estados.Pendiente)
            throw new ReglaNegocioException("Solo se puede marcar como listo un pedido pendiente");

        pedido.Estado = Estados.Listo;
        await _pedidos.GuardarCambiosAsync();
        return Mapear(pedido, false);
    }

    public async Task<PedidoRespuestaDto> CompletarAsync(int id, string rol, int? sucursalDelEmpleado)
    {
        var pedido = await ObtenerDeSucursalAsync(id, rol, sucursalDelEmpleado);

        if (pedido.Estado != Estados.Listo)
            throw new ReglaNegocioException("Solo se puede entregar o enviar un pedido que esté listo");

        pedido.Estado = pedido.Tipo == Tipos.Local ? Estados.Entregado : Estados.Enviado;
        await _pedidos.GuardarCambiosAsync();
        return Mapear(pedido, false);
    }

    // ---------- Ayudas

    // Un cocinero o mesero no puede tocar pedidos de otra sucursal
    private async Task<Pedido> ObtenerDeSucursalAsync(int id, string rol, int? sucursalDelEmpleado)
    {
        var pedido = await _pedidos.ObtenerPorIdAsync(id)
            ?? throw new NoEncontradoException("El pedido no existe");

        if (rol != Roles.Admin && pedido.SucursalId != sucursalDelEmpleado)
            throw new NoEncontradoException("El pedido no existe");

        return pedido;
    }

    private static PedidoRespuestaDto Mapear(Pedido p, bool incluirCodigo) => new(
        p.Id,
        incluirCodigo ? p.CodigoSeguimiento : null,
        p.Tipo,
        p.SucursalId,
        p.Sucursal.Nombre,
        p.Mesa?.Numero,
        p.NombreCliente,
        p.Telefono,
        p.Direccion,
        p.Estado,
        p.Total,
        p.FechaCreacion,
        p.Notas,
        p.Detalles
            .Select(d => new PedidoDetalleDto(d.Producto.Nombre, d.Cantidad, d.PrecioUnitario, d.Cantidad * d.PrecioUnitario))
            .ToList());
}
