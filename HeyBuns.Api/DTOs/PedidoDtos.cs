using System.ComponentModel.DataAnnotations;

namespace HeyBuns.Api.DTOs;

public class PedidoItemDto
{
    [Range(1, int.MaxValue, ErrorMessage = "El producto no es válido")]
    public int ProductoId { get; set; }

    [Range(1, 50, ErrorMessage = "La cantidad debe ser de 1 a 50")]
    public int Cantidad { get; set; }
}

public class PedidoCrearDto
{
    // "Local" (cliente en su mesa) o "Domicilio"
    [Required(ErrorMessage = "El tipo de pedido es obligatorio")]
    public string Tipo { get; set; } = "";

    [Range(1, int.MaxValue, ErrorMessage = "Debes elegir una sucursal")]
    public int SucursalId { get; set; }

    // Solo para pedidos Local, el número de mesa viene en el QR
    public int? MesaNumero { get; set; }

    [Required(ErrorMessage = "El nombre es obligatorio")]
    [MaxLength(100)]
    public string NombreCliente { get; set; } = "";

    // Obligatorios para pedidos a domicilio
    [MaxLength(20)]
    public string? Telefono { get; set; }

    [MaxLength(200)]
    public string? Direccion { get; set; }

    [MaxLength(200)]
    public string? Notas { get; set; }

    [Required(ErrorMessage = "El pedido necesita productos")]
    public List<PedidoItemDto> Detalles { get; set; } = new();
}

public record PedidoDetalleDto(string Producto, int Cantidad, decimal PrecioUnitario, decimal Subtotal);

public record PedidoRespuestaDto(
    int Id,
    string? CodigoSeguimiento,
    string Tipo,
    int SucursalId,
    string Sucursal,
    int? MesaNumero,
    string NombreCliente,
    string? Telefono,
    string? Direccion,
    string Estado,
    decimal Total,
    DateTime FechaCreacion,
    string? Notas,
    List<PedidoDetalleDto> Detalles);
