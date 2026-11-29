namespace HeyBuns.Api.Models;

// Estados por los que pasa un pedido:
// Pendiente (lo ve el cocinero) -> Listo (lo ve el mesero) -> Entregado (local) o Enviado (domicilio)
// Cancelado solo se puede poner mientras el pedido siga Pendiente
public static class Estados
{
    public const string Pendiente = "Pendiente";
    public const string Listo = "Listo";
    public const string Entregado = "Entregado";
    public const string Enviado = "Enviado";
    public const string Cancelado = "Cancelado";
}

public static class Tipos
{
    public const string Local = "Local";
    public const string Domicilio = "Domicilio";
}
