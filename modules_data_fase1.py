# -*- coding: utf-8 -*-
"""
Datos Maestros y Procedimientos Operativos: Fase 1 Starter (Núcleo Operativo Básico)
Módulos: [1] Ventas, [3] Inventario, [4] Compras, [8] CxC, [9] CxP, [12] Contabilidad y [17] WMS.
"""

FASE1_MODULES = [
    {
        "num": "1",
        "name": "Ventas & Facturación",
        "folder_name": "Modulo 1 NyTEX Ventas",
        "phase_label": "Fase 1: Starter (Núcleo Operativo Básico)",
        "phase_dir": "Fase 1 Starter",
        "macro_area": "Área 1: Dirección Comercial",
        "circuit": "Order-to-Cash (O2C) / Lead-to-Order (L2O)",
        "subtitle": "Gestión del Ciclo Comercial Completo: Cotizaciones, Pedidos en Firme, Facturación Electrónica DTE, Descuento Automático de Stock y Pólizas Contables",
        "entities": "Cotizaciones, Órdenes de Venta (OV-XXXX), Facturas CFDI / DTE, Clientes y Líneas de Pedido",
        "routes": "/app/ventas, /app/circuito-fase1",
        "interconnections_summary": (
            "• [2] CRM: Recepción automática de cotizaciones aprobadas (SO-XXXX) y retorno en tiempo real al facturar (Facturar ➔ CxC): marca la tarjeta del CRM con la etiqueta ✓ Facturada (FAC-XXXX) y la mueve automáticamente a la columna Facturado del Kanban.\n"
            "• [3] Inventario: Descuento inmediato de existencias físicas por sucursal; cuando se habilita la opción 'Facturar SKUs en Negativo', permite vender sin existencias previas registrando automáticamente cada evento en el Monitor de Regularización de Inventario Negativo (/app/inventario?tab=negativos) para ajuste automático al ingresar la factura de compra.\n"
            "• [17] WMS: Disparo automático de la orden de preparación (Picking y Packing) al confirmar pedido.\n"
            "• [7] Logística: Disparo automático de Orden de Embarque, Guía de Remisión y Hoja de Ruta para pedidos con entrega a domicilio.\n"
            "• [8] CxC: Generación de cuenta por cobrar, plazo de crédito y exigibilidad de pago al facturar.\n"
            "• [12] Contabilidad: Asiento automático de Póliza de Diario/Ingreso (Ingresos por Ventas, IVA Débito y Costo de Venta)."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [1] en el Ecosistema Comercial",
            "2. Ubicación en el Macrocircuito Order-to-Cash (O2C)",
            "3. Estructura de Pantallas, Vistas Operativas, Barra de Acciones y Tarjetas KPI",
            "4. Procedimiento Operativo N° 1: Captura de Nueva Cotización y Búsqueda Predictiva de SKUs",
            "5. Procedimiento Operativo N° 2: Confirmación de Pedido y Disparo Automático a WMS [17]",
            "6. Procedimiento Operativo N° 3: Facturación Electrónica (DTE), Generación de CxC [8] y Sincronización a CRM [2]",
            "7. Procedimiento Operativo N° 4: Tratamiento de Ventas de Mostrador y Clientes sin Registro Previo",
            "8. Procedimiento Operativo N° 5: Facturación de SKUs en Negativo (Sin Existencias) y Enlace al Monitor de Regularización [3]",
            "9. Procedimiento Operativo N° 6: Anulaciones y Limpieza Total de Ventas y Facturas (Reinicio de Pruebas)",
            "10. Matriz de Integración e Interconexión con [2] CRM, [3] Inventario, [17] WMS, [7] Logística, [8] CxC y [12] Contabilidad",
            "11. Gobernanza Comercial, Segregación de Funciones (SoD) y Reglas de Auditoría"
        ],
        "executive_summary": (
            "El Módulo [1] NyTEX Ventas & Facturación es el motor generador de ingresos de la empresa. Gestiona de manera centralizada "
            "el ciclo de ventas desde el primer contacto formal (cotización) hasta la conversión en pedido en firme y la posterior "
            "emisión del comprobante fiscal (Factura electrónica / DTE).\n\n"
            "Al operar como núcleo de la Fase 1: Starter, permite una venta fluida tanto para clientes corporativos con crédito como "
            "para transacciones ágiles de mostrador (público en general), coordinando de forma automática a los almacenes y a la contabilidad. "
            "Además, incorpora un control auditable de Facturación en Negativo (desactivado por defecto) para atender escenarios operativos "
            "donde la mercadería llega físicamente a bodega antes que la factura de compra, garantizando su regularización automática posterior."
        ),
        "purpose_detail": (
            "En la operación diaria, el personal de ventas necesita responder con agilidad a las cotizaciones de los clientes sin "
            "vender productos agotados ni aplicar precios incorrectos. El Módulo [1] resuelve esto integrando el catálogo en tiempo real con "
            "[3] Inventario, permitiendo consultar existencias disponibles en múltiples bodegas al momento de digitar cada partida.\n\n"
            "Cuando la operación requiere despachar producto físicamente recibido en tienda antes de que Compras registre la factura DTE del proveedor, "
            "la política opcional 'Venta en Negativo' (global o autorizada por orden) permite facturar sin bloquear caja y encola de forma automática "
            "cada SKU negativo en el Monitor de Regularización de [3] Inventario. Asimismo, elimina la duplicidad de captura transformando cotizaciones "
            "en Pedidos Confirmados hacia [17] WMS y facturas electrónicas en [8] CxC con un solo clic."
        ),
        "without_module_impact": (
            "Si la empresa no opera con el Módulo de Ventas centralizado:\n"
            "1. Venta a ciegas: Los vendedores comercializan productos sin stock ni trazabilidad, generando retrasos, quejas y descuadres sin control de regularización.\n"
            "2. Fugas de dinero y errores de precio: Cotizaciones manuales en Excel con márgenes erróneos o descuentos no autorizados.\n"
            "3. Facturación desfasada: Retrasos de días entre la entrega del producto y la emisión de la factura, retrasando el flujo de caja.\n"
            "4. Descuadre contable: El departamento de contabilidad debe capturar manualmente las pólizas de ventas, acumulando rezagos de semanas."
        ),
        "ecosystem_context": (
            "Dentro del circuito Order-to-Cash (O2C), el Módulo de Ventas actúa como el gatillo iniciador. Recibe oportunidades del CRM "
            "o solicitudes directas de clientes, compromete o descuenta stock físico (incluyendo control auditado de stock negativo cuando está autorizado) y orquesta la entrega logística y la cobranza financiera."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO OPERATIVO ORDER-TO-CASH (O2C)                              |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  [1] COTIZACIÓN / ORDEN  -->  [17] SURTIDO WMS  -->  [7] LOGÍSTICA / RUTA  -->  [1] FACTURACIÓN  -->  [8] CxC / [12] POLIZA |\n"
            "|   - Seleccionar Cliente        - Picking Lector RF    - Timbrado DTE        - Cuenta x Cobrar   |\n"
            "|   - Partidas de SKUs / Neg.    - Packing y Guía       - Rebaja Kardex [3]   - Póliza de Diario  |\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla principal de NyTEX Ventas (/app/ventas) cuenta con una barra superior de KPIs en vivo (Total Facturado, Órdenes Totales, En Flujo WMS/Logística y Cotizaciones Abiertas), "
            "filtros rápidos (Todas, Cotizaciones, En Proceso, Entregadas, Canceladas), buscador por folio/cliente/SKU y controles superiores: "
            "[Actualizar], [🗑️ Limpiar Ventas y Facturas], el interruptor global [🔒 Venta en Negativo: OFF / ⚠️ Venta en Negativo: ON], "
            "el indicador rojo en vivo [🔴 N SKU(s) en Negativo (-X)] (visible automáticamente cuando existen productos vendidos sin stock pendientes de compra, enlazado directo a [3] Inventario), "
            "[⚡ Monitor Trazabilidad O2C] y [+ NUEVA ORDEN / COTIZACIÓN]. "
            "La tabla operativa despliega Folio (incluyendo origen CRM y etiqueta '⚠️ En Negativo' cuando aplica), Cliente, Términos y Pago, Total USD, Estado Operativo, Facturación CxC y Botones de Acción Rápida (Detalle, Ticket, Confirmar ➔ WMS, Entrega Bodega, 🧾 Facturar ➔ CxC y Anular)."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Indicador KPI", "Fórmula / Valor", "Propósito Operativo"],
            "data": [
                ["Ventas del Mes", "Σ Facturas Emitidas (Mes)", "Control de cumplimiento de cuota comercial del periodo"],
                ["Pedidos Pendientes", "Count(Órdenes en Proceso)", "Monitoreo del cuello de botella en surtido y despacho"],
                ["SKUs en Negativo (Badge Vivo)", "Count(SKUs con stock < 0) / (-Unidades)", "Alerta en cabecera de productos facturados sin compra previa pendientes de regularizar en [3] Inventario"],
                ["Tasa de Conversión", "(Cotizaciones Vendidas / Total) * 100", "Efectividad del equipo de ventas al cerrar propuestas"],
                ["Ticket Promedio", "Total Venta / Número de Facturas", "Medición de volumen y venta cruzada por transacción"]
            ]
        },
        "procedures": [
            {
                "title": "Captura de Nueva Cotización y Búsqueda Predictiva de SKUs",
                "callout": {
                    "title": "REGLA OPERATIVA DE COTIZACIONES Y STOCK POR SUCURSAL",
                    "text": "Toda cotización valida existencias en tiempo real en la sucursal seleccionada. Si un SKU está agotado, el sistema bloquea la venta por defecto ('Sin stock'), salvo que se active la política de 'Venta en Negativo' (global o puntual para la orden).",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El vendedor inicia el proceso comercial capturando los requerimientos del cliente en el formulario oficial de orden."
                ),
                "steps": [
                    "Hacer clic en el botón [+ NUEVA ORDEN / COTIZACIÓN] en la esquina superior derecha.",
                    "Seleccionar la Sucursal de Venta y el Cliente en el buscador predictivo. Para público general, elegir BP-GEN (Venta Mostrador).",
                    "Ingresar la Dirección de Entrega (en Logística) y los Términos de Pago (Contado / Anticipado, Crédito 15 días, Crédito 30 días).",
                    "En el buscador del catálogo, escribir el nombre o código del producto. Se mostrará la existencia actual en la sucursal seleccionada y el precio de lista.",
                    "Especificar la cantidad solicitada. El sistema calculará automáticamente Subtotal, IVA (13%) y Total.",
                    "Hacer clic en el botón de confirmación según modalidad ([Registrar Cotización], [🏪 Registrar Venta Entregada en Caja], [📦 Registrar Despacho Mixto] o [🏭 Registrar Entrega en Rampa de Bodega])."
                ],
                "table": {
                    "widths": [1.8, 1.4, 3.3],
                    "headers": ["Campo del Formulario", "Tipo de Dato", "Validación y Regla de Negocio"],
                    "data": [
                        ["Cliente", "Buscador Predictivo", "Obligatorio. Filtra letra a letra por nombre, código BP o NIT; carga dirección registrada."],
                        ["Términos de Pago", "Selector", "Define la fecha de vencimiento automática al emitir la factura CxC [8]."],
                        ["SKU / Producto", "Buscador Predictivo", "Muestra existencias reales por sucursal; bloquea si falta stock o habilita '⚠️ + En Negativo' si la política está activa."],
                        ["Modalidad de Despacho", "Selector", "Logística (cotización), Mostrador (rebaja inmediata), Mixto o Rampa de Bodega."]
                    ]
                },
                "technical_box": "POST /api/ventas/orders\nPayload: { \"clientCode\": \"BP-001\", \"branch\": \"Sucursal Central (San Salvador)\", \"deliveryMode\": \"mostrador\", \"allowNegativeStock\": true, \"items\": [{\"sku\": \"SKU-001\", \"quantity\": 5, \"unitPrice\": 45.00}] }\nResponse: 201 Created -> { \"orderCode\": \"SO-2026-0891\", \"soldInNegative\": true }"
            },
            {
                "title": "Confirmación de Pedido y Disparo a WMS [17]",
                "callout": {
                    "title": "COMPROMISO DE STOCK EN FIRME",
                    "text": "Al presionar Confirmar, el stock de la sucursal se descuenta en Kardex [3] y se emite la orden de surtido hacia [17] WMS. Si la orden fue autorizada para venta en negativo, registra el déficit exacto en el Monitor de Regularización.",
                    "bg": "EFF6FF", "border": "3B82F6"
                },
                "description": (
                    "Cuando el cliente aprueba la propuesta formal, la orden debe transformarse en Pedido en Firme para surtido."
                ),
                "steps": [
                    "Ubicar la cotización en la lista de órdenes bajo el filtro [Cotizaciones].",
                    "Hacer clic en el botón de acción [⚡ Confirmar ➔ WMS].",
                    "El sistema valida en milisegundos las existencias en la sucursal asignada (o aplica la autorización de venta en negativo si corresponde).",
                    "El estado cambia inmediatamente a 'En Preparación WMS' y se emite la orden de preparación digital hacia [17] WMS.",
                    "Se imprime o envía por correo la confirmación de pedido al cliente con fecha estimada de entrega."
                ]
            },
            {
                "title": "Facturación Electrónica (DTE / CFDI), Generación de CxC [8] y Sincronización con CRM [2]",
                "callout": {
                    "title": "TIMBRADO, PÓLIZA CONTABLE, ENLACE NEGATIVO Y CIERRE AUTOMÁTICO EN CRM",
                    "text": "La emisión de la factura (🧾 Facturar ➔ CxC) genera el folio FAC-XXXX en [8] CxC, asienta la póliza automática en [12] Contabilidad, enlaza el número de factura oficial a cualquier evento pendiente en el Monitor de Stock Negativo [3] y, si la orden proviene de [2] CRM, etiqueta la tarjeta como ✓ Facturada y la traslada a la columna Facturado.",
                    "bg": "FEF2F2", "border": "DC2626"
                },
                "description": (
                    "Al completarse el surtido o acordarse el despacho, se procede a emitir el comprobante tributario definitivo."
                ),
                "steps": [
                    "Ubicar la orden (propia o recibida desde [2] CRM) en la tabla de Ventas.",
                    "Hacer clic en el botón morado [🧾 Facturar ➔ CxC].",
                    "El motor de NyTEX emite el folio fiscal FAC-2026-XXXX, registra la cuenta por cobrar en [8] CxC y asienta la Póliza de Diario en [12] Contabilidad.",
                    "Si la orden incluía SKUs vendidos en negativo, el sistema asocia automáticamente el folio FAC-2026-XXXX al registro pendiente en [3] Inventario → Monitor de Negativos.",
                    "Automáticamente el sistema notifica al CRM (vía servidor y canal en vivo) para colocar la etiqueta verde [✓ Facturada] y mover la oportunidad a la columna [Facturado]."
                ]
            },
            {
                "title": "Tratamiento de Ventas de Mostrador (Público General)",
                "description": (
                    "Para ventas de piso o mostrador sin registro de cliente previo:",
                    "• Se selecciona el socio comodín: BP-GEN (Público en General / Venta Mostrador) y modalidad '🏪 Entrega Inmediata en Caja / Mostrador'.\n"
                    "• Términos de pago: Contado / Anticipado con selector de medio de pago (Efectivo con cálculo de vuelto, Tarjeta POS, Transferencia o Cheque).\n"
                    "• El stock de la sucursal se descuenta inmediatamente en Kardex [3] y la orden nace en estado 'Entregado'."
                ),
                "steps": [
                    "Abrir formulario de orden, elegir modalidad '🏪 Entrega Inmediata en Caja / Mostrador' y cliente BP-GEN.",
                    "Agregar los productos entregados al momento al comprador.",
                    "Seleccionar método de pago inmediato (Efectivo / Tarjeta / Transferencia / Cheque) e ingresar monto recibido si es Efectivo.",
                    "Hacer clic en [🏪 Registrar Venta Entregada en Caja] (o [⚠️ Registrar Venta Mostrador en Negativo] si algún SKU tiene stock en 0 con política habilitada). El ticket se imprime y el stock se rebaja al instante."
                ]
            },
            {
                "title": "Facturación de SKUs en Negativo (Sin Existencias) y Enlace al Monitor de Regularización [3]",
                "callout": {
                    "title": "OPERACIÓN CONTINUA CON TRAZABILIDAD 100% AUDITABLE",
                    "text": "Cuando la mercadería física llega antes a tienda o bodega que la factura de compra DTE del proveedor, la opción 'Facturar en Negativo' evita detener la facturación. Todo SKU facturado sin existencias queda señalado automáticamente en rojo en Ventas [1], Compras [4] e Inventario [3] y se regulariza solo al ingresar la compra.",
                    "bg": "FFFBEB", "border": "D97706"
                },
                "description": (
                    "NyTEX conserva por defecto el bloqueo estricto contra sobreventa (OFF), pero ofrece dos mecanismos controlados para autorizar facturación en negativo cuando la operación lo amerita:"
                ),
                "steps": [
                    "Opción A — Activación Global (persistente en base de datos): En la cabecera de [1] Ventas, pulsar el interruptor [🔒 Venta en Negativo: OFF] para cambiarlo a [⚠️ Venta en Negativo: ON] (también puede activarse/desactivarse desde [3] Inventario → Monitor de Negativos o [26] Configuración → Divisas y Parámetros Operativos; el cambio se sincroniza al instante en todos los módulos).",
                    "Opción B — Autorización Puntual por Orden (manteniendo el modo global OFF): Dentro del modal [+ NUEVA ORDEN / COTIZACIÓN], al detectar un SKU sin stock suficiente aparece el cuadro de alerta con la casilla [☑ Autorizar esta venta en negativo (mercadería ya recibida físicamente, factura de compra pendiente)] y un botón opcional para activar la política globalmente.",
                    "Selección de SKUs sin existencia: Con la política activa (global o puntual), los productos agotados o en saldo negativo del catálogo habilitan el botón ámbar [⚠️ + En Negativo], mostrando la proyección negativa (ej. 0 → -5 unidades) y el aviso ámbar 'Facturación en Negativo Autorizada'.",
                    "Registro y Facturación: Pulsar [⚠️ Registrar Venta Mostrador en Negativo] (o [⚠️ Registrar Orden en Negativo]) y luego emitir la factura con [🧾 Facturar ➔ CxC]. El sistema descuenta el stock real de la sucursal a negativo (ej. -5), asienta el movimiento 'SALIDA_VENTA_NEGATIVO' en Kardex [3], marca la fila con la insignia [⚠️ En Negativo] y registra el evento enlazado al folio FAC-2026-XXXX.",
                    "Seguimiento y Ajuste Automático: En la cabecera de [1] Ventas y [4] Compras aparece inmediatamente el indicador rojo parpadeante [🔴 N SKU(s) en Negativo (-X)]. Al hacer clic se abre el Monitor de Regularización en [3] Inventario; en cuanto ingrese la factura DTE, Orden de Compra (PO) o entrada directa en bodega, el stock negativo se compensa automáticamente (ej. -5 + 12 = +7) y el registro pasa al Historial de Regularizaciones."
                ],
                "table": {
                    "widths": [1.8, 1.5, 3.2],
                    "headers": ["Escenario", "Comportamiento del Sistema", "Trazabilidad y Regularización"],
                    "data": [
                        ["Política Global OFF (por defecto)", "Bloquea guardar/confirmar/facturar (HTTP 400 INSUFFICIENT_STOCK).", "Protege contra sobreventa accidental; permite excepción puntual mediante casilla en el modal."],
                        ["Política Global ON o Autorizada en Orden", "Permite agregar '⚠️ + En Negativo' y facturar dejando stock real negativo por sucursal.", "Crea registro NegativeStockAdjustment + Kardex SALIDA_VENTA_NEGATIVO + badge rojo en [1], [3] y [4]."],
                        ["Anulación de Orden en Negativo (no facturada)", "Al pulsar [✕ Anular], reintegra el stock a la sucursal.", "Cierra automáticamente el evento pendiente en el Monitor de Negativos."],
                        ["Ingreso posterior de Factura DTE / OC-PO / Entrada", "Suma desde el saldo negativo real (ej. -5 + 12 = +7) y adopta el costo real de compra en CPP.", "Marca el evento como 'Regularizado' (o 'Parcialmente Regularizado') con variación de costo en [3] Inventario."]
                    ]
                },
                "technical_box": "PATCH /api/ventas/negative-stock-setting\nPayload: { \"allowNegativeStock\": true }\nGET /api/inventario/negative-stock-report -> { \"summary\": { \"negativeSkusCount\": 1, \"totalNegativeUnits\": 5 }, \"negativeItems\": [...], \"regularizedHistory\": [...] }"
            },
            {
                "title": "Anulación Individual y Limpieza Total de Ventas y Facturas (Reinicio de Pruebas)",
                "callout": {
                    "title": "CONTROL DE LIMPIEZA TOTAL (AMBIENTES DE PRUEBA / DEMO)",
                    "text": "El botón [🗑️ Limpiar Ventas y Facturas] exige confirmación explícita y reinicia únicamente Ventas, CxC, tareas WMS, despachos y pólizas de facturación a cero ($0.00 / 0 órdenes), preservando intactos Inventario, Business Partners, Empleados y Configuración.",
                    "bg": "FEF2F2", "border": "DC2626"
                },
                "description": (
                    "Para depurar órdenes no facturadas o dejar completamente limpio el módulo tras ciclos de demostración y pruebas:",
                    "• Anulación individual: en cualquier orden aún no facturada, presionar [✕ Anular] para cancelar la orden, reintegrar su stock en [3] Inventario (cerrando automáticamente cualquier pendiente de stock negativo) y anular su tarea WMS asociada.\n"
                    "• Limpieza total: en la barra superior del módulo, presionar [🗑️ Limpiar Ventas y Facturas] (ejecuta POST /api/ventas/orders/clear-all) para eliminar todas las órdenes de venta, facturas CxC, tareas WMS, despachos y pólizas generadas por ventas/facturación, reiniciando la correlatividad a SO-2026-001 y FAC-2026-0001."
                ),
                "steps": [
                    "Para cancelar una sola orden no facturada, pulsar [✕ Anular] en su fila.",
                    "Para limpiar todas las ventas y facturaciones acumuladas, pulsar [🗑️ Limpiar Ventas y Facturas] en la barra superior.",
                    "Confirmar el diálogo de seguridad; el sistema limpia Ventas, CxC, WMS y Despachos y registra el evento en la bitácora de auditoría."
                ]
            }
        ],
        "governance_text": (
            "El Módulo de Ventas exige segregación de funciones entre quienes cotizan, quienes autorizan descuentos especiales o "
            "ventas en negativo, y quienes facturan fiscalmente. Ningún usuario puede anular una factura sin la clave de supervisión comercial."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol Operativo", "Nivel de Permisos", "Restricciones de Gobernanza"],
            "data": [
                ["Vendedor / Asesor", "Crear Cotizaciones, Consultar Stock", "No puede modificar precios mínimos ni autorizar crédito."],
                ["Supervisor Comercial", "Aprobar Descuentos, Autorizar Venta en Negativo, Liberar Pedidos", "Autoriza excepciones comerciales y supervisa el cierre de SKUs negativos en [3] Inventario."],
                ["Cajero / Facturador", "Emitir Facturas DTE, Cobrar Mostrador", "No puede alterar cantidades ni partidas ya aprobadas."],
                ["Auditor / Administrador", "Acceso Total y Registro Inmutable", "Visualiza bitácora completa de eventos y regularizaciones de stock negativo en /app/seguridad."]
            ]
        },
        "golden_rules": (
            "1. Control estricto de existencias con excepción auditable: Por defecto el sistema bloquea toda venta sin stock (OFF). Si se habilita 'Facturar en Negativo' (ON o por orden) por llegada anticipada de mercadería, cada SKU queda marcado obligatoriamente en el Monitor de Regularización de [3] Inventario hasta ingresar su factura de compra.\n"
            "2. Descuentos auditados: Cualquier descuento que supere la matriz permitida requerirá código de autorización gerencial.\n"
            "3. Facturación sincronizada: No se emitirán facturas fiscales sin orden previa aprobada o registro de caja liquidado."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[2] CRM", "Compra de SKUs / Ganado", "[1] Ventas", "Crea automáticamente la Orden de Venta (SO-XXXX) en estado Cotización lista para facturación."],
                ["[1] Ventas", "Facturar ➔ CxC", "[2] CRM", "Marca la oportunidad con la etiqueta ✓ Facturada (FAC-XXXX) y la mueve automáticamente a la columna Facturado."],
                ["[1] Ventas", "Venta/Facturación en Negativo", "[3] Inventario & [4] Compras", "Rebaja saldo real a negativo (SALIDA_VENTA_NEGATIVO), enciende badge rojo en [1]/[3]/[4] y registra evento para ajuste automático al recibir la compra."],
                ["[1] Ventas", "Confirmar Pedido (Bodega)", "[17] WMS", "Crea orden de picking; aparta stock físico en almacén."],
                ["[1] Ventas", "Confirmar Pedido (A Domicilio)", "[7] Logística", "Genera orden de embarque, asigna camión, chofer y programa hoja de ruta vehicular."],
                ["[7] Logística", "Confirmar Entrega en Destino", "[1] Ventas", "Actualiza la orden comercial al estado Entregado con acuse de recibo."],
                ["[1] Ventas", "Facturar ➔ CxC", "[8] CxC", "Registra saldo deudor a nombre del cliente con fecha de vencimiento."],
                ["[1] Ventas", "Facturar ➔ CxC", "[3] Inventario", "Descarga unidades del Kardex permanente valorizado y enlaza FAC-XXXX si existía saldo negativo."],
                ["[1] Ventas", "Facturar ➔ CxC", "[12] Contabilidad", "Póliza automática: Cargo a Clientes, Abono a Ventas e IVA Débito."]
            ]
        }
    },
    {
        "num": "3",
        "name": "Inventario & Control de Stock",
        "folder_name": "Modulo 3 NyTEX Inventario y Control de Stock",
        "phase_label": "Fase 1: Starter (Núcleo Operativo Básico)",
        "phase_dir": "Fase 1 Starter",
        "macro_area": "Área 2: Cadena de Suministro",
        "circuit": "Inventory-to-Supply / Kardex Valued (CPP Art. 142-A C.T.)",
        "subtitle": "Control Integral de Existencias Multialmacén, Bandeja de Recepciones Físicas de Bodega (OC de Compras & Facturas DTE), Monitor de Productos Facturados en Negativo con Regularización Automática, Homologación de SKUs, Kardex y Costeo Promedio Ponderado",
        "entities": "Artículos (SKUs), Almacenes y Sucursales, Bandeja de Recepciones Bodega (OC-PO & DTE), Monitor de Stock Negativo (NegativeStockAdjustment), Homologaciones de Proveedor, Movimientos de Kardex y Ajustes",
        "routes": "/app/inventario, /app/inventario?tab=recepciones, /app/inventario?tab=negativos, /app/circuito-fase1",
        "interconnections_summary": (
            "• [4] Compras: Recibe en la bandeja '📦 RECEPCIONES BODEGA (OC & DTE)' las Órdenes de Compra enviadas por Compras para conteo físico obligatorio antes de afectar stock, CxP o Contabilidad, y alerta en cabecera cuando existen SKUs facturados en negativo pendientes de ingreso de compra.\n"
            "• [1] Ventas: Consulta en tiempo real de stock disponible por sucursal, descargo automático por ventas facturadas y captura en vivo de toda venta autorizada en negativo (SALIDA_VENTA_NEGATIVO) en el Monitor de Regularización (/app/inventario?tab=negativos).\n"
            "• [9] CxP y [12] Contabilidad: Al confirmar el conteo físico de una OC en Bodega, dispara automáticamente el pasivo en CxP [9], regulariza cualquier saldo negativo pendiente adoptando el costo real de compra en CPP, y asienta la póliza contable cuadrada [12] únicamente por las unidades realmente recibidas; en facturas DTE con faltante activa cuenta puente 1104-09 y retención en CxP.\n"
            "• [17] WMS: Sincronización de ubicaciones físicas (racks, pasillos) con el saldo contable del Kardex."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [3] en la Cadena de Suministro",
            "2. Estructura del Kardex Permanente, Existencias por Sucursal y Costeo Promedio Ponderado (CPP)",
            "3. Estructura de Pantallas, Alerta de Recepciones Pendientes, Indicador de SKUs Negativos y Semáforo de Existencias",
            "4. Procedimiento Operativo N° 1: Validación Física en Bodega de Compras (OC-PO / DTE-03) vs. Notas de Crédito (DTE-05)",
            "5. Procedimiento Operativo N° 2: Manejo de Recepciones Parciales, Faltantes y Entregas Complementarias (3-Way Match)",
            "6. Procedimiento Operativo N° 3: Indicador de Productos Facturados en Negativo y Regularización Automática al Ingresar Compra / DTE",
            "7. Procedimiento Operativo N° 4: Alta de SKUs (Precio Venta, Stock Mín./Máx.), Carga Masiva CSV y Kits/Canastas Promocionales",
            "8. Matriz de Integración con [4] Compras, [1] Ventas, [9] CxP, [12] Contabilidad y [17] WMS",
            "9. Gobernanza, Segregación de Funciones en Bodega y Reglas de Oro"
        ],
        "executive_summary": (
            "El Módulo [3] NyTEX Inventario & Control de Stock es la columna vertebral de la custodia física y valorizada "
            "de las mercancías, materias primas y suministros de la organización. Garantiza que cada unidad física existente "
            "en las bodegas y sucursales tenga un reflejo exacto en el Kardex y en los libros contables.\n\n"
            "Incorpora la Bandeja Unificada de Recepciones de Bodega (OC & DTE) —donde el Jefe de Bodega realiza el conteo "
            "físico obligatorio tanto de las Órdenes de Compra enviadas desde [4] Compras como de las Facturas DTE del Buzón Fiscal— "
            "y el Monitor Ejecutivo de Productos Facturados en Negativo, que concentra todos los SKUs vendidos sin existencias previas "
            "en [1] Ventas y ejecuta el ajuste automático de existencias y CPP en cuanto ingresa la factura de compra o recepción en bodega."
        ),
        "purpose_detail": (
            "Sin una validación física previa en bodega, las empresas sufren de 'stock fantasma': productos que el sistema "
            "asume recibidos al 100% aunque el proveedor entregó incompleto o con daños.\n\n"
            "En NyTEX, ninguna Orden de Compra suma existencias hasta que Bodega [3] confirma las cantidades realmente contadas. "
            "Además, el módulo calcula el Costo Promedio Ponderado (Art. 142-A C.T.), memoriza homologaciones de código proveedor "
            "y factores de empaque (ej. fardo F-4 = ×4 unidades), rastrea en tiempo real los SKUs facturados en negativo para "
            "regularizarlos automáticamente contra cada nueva compra (sin distorsionar el CPP), y sincroniza al instante con [9] CxP y [12] Contabilidad."
        ),
        "without_module_impact": (
            "La ausencia de un control de inventarios con recepción física validada y seguimiento de negativos provoca:\n"
            "1. Existencias fantasma al sumar automáticamente compras incompletas sin conteo en andén.\n"
            "2. Ventas sin compra previa que se pierden de vista y dejan descuadres permanentes en stock y costos.\n"
            "3. Mermas y robo hormiga no detectados por falta de trazabilidad inmutable en el Kardex.\n"
            "4. Descuadre entre el inventario físico y las cuentas contables 1105/1106 en [12] Contabilidad."
        ),
        "ecosystem_context": (
            "El módulo actúa como guardián físico entre [4] Compras, la manufactura ([5] Producción), la operación en piso ([17] WMS) "
            "y la comercialización ([1] Ventas), asegurando que solo las unidades validadas físicamente impacten el Kardex y que todo "
            "SKU facturado en negativo se concilie automáticamente contra su factura o recepción de compra."
        ),
        "circuit_diagram": (
            "+--------------------------------------------------------------------------------------------------+\n"
            "|        CICLO INTEGRAL DE INVENTARIOS, RECEPCIÓN BODEGA [3] Y REGULARIZACIÓN DE NEGATIVOS         |\n"
            "+--------------------------------------------------------------------------------------------------+\n"
            "|  [4] COMPRAS / BUZÓN DTE ➔ [3] BANDEJA BODEGA (OC & DTE) ➔ [3] KARDEX (CPP) ➔ [9] CxP / [12]     |\n"
            "|   - Envía OC-PO o DTE       - Conteo físico real            - Compensa negativos (-5 + 12 = +7)   |\n"
            "|   - Badge SKUs Negativos    - Detecta faltante / backorder  - Adopta CPP real + Historial Ajuste |\n"
            "+--------------------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La vista principal de Inventarios (/app/inventario) muestra en cabecera la insignia oficial 'Módulo [3] NyTEX Inventario & Control de Stock' "
            "y los accesos rápidos: [⚡ Monitor Abastecimiento & Planta], [Ir a Compras [4]], [Ir a Producción [5]], [📊 EXPORTAR CSV], "
            "el botón destacado [📦 RECEPCIONES BODEGA (OC & DTE)] (con contador parpadeante cuando hay entregas pendientes), "
            "el botón carmesí [🔴 FACTURADOS EN NEGATIVO (N)] (que abre el Monitor de Regularización de Stock Negativo), "
            "[📂 CARGA BATCH (CSV)], [📥 ENTRADA / INGRESO DE STOCK], [📜 HISTORIAL KITS], [🧺 ARMAR KIT / CANASTA] y [+ NUEVO SKU / PRODUCTO].\n\n"
            "El tablero superior incluye 5 tarjetas KPI interactivas —incluyendo la 5ª tarjeta roja [Facturados en Negativo]— y el filtro de estado "
            "[🔴 Solo Stock Negativo] en la tabla del catálogo, resaltando en rojo los saldos negativos totales y por sucursal. "
            "Cuando existen Órdenes de Compra/DTE esperando conteo físico o SKUs facturados en negativo, se despliegan banners de alerta dedicados justo encima del catálogo."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["KPI de Inventario", "Fórmula / Indicador", "Objetivo Operacional"],
            "data": [
                ["Exactitud de Registro (ERI)", "(Items Correctos / Items Auditados) * 100", "Meta > 98% de coincidencia entre conteo físico y Kardex"],
                ["Recepciones Pendientes Bodega", "Count(OC-PO + DTE en 'Pendiente Bodega')", "Descargas esperando validación física el mismo día"],
                ["Facturados en Negativo", "Count(SKUs con stock < 0) / (-Unidades Déficit)", "Control inmediato de productos vendidos antes de registrar su factura de compra"],
                ["Faltantes Abiertos (3-Way Match)", "Count(Recepciones 'Parcial (Con Faltante)')", "Seguimiento de entregas complementarias o cierre con DTE-05"],
                ["Valorización Total (CPP)", "Σ (Max(0, Existencia) * Costo Promedio Ponderado)", "Cuadre exacto al centavo contra cuenta de Inventario en [12] sin distorsión por negativos"]
            ]
        },
        "procedures": [
            {
                "title": "Validación Física en Bodega de Compras (OC-PO / DTE-03) vs. Notas de Crédito (DTE-05)",
                "callout": {
                    "title": "REGLA CLAVE: ENTRADAS DE COMPRA (DTE-03 / OC-PO) VS. NOTAS DE CRÉDITO (DTE-05)",
                    "text": "Tanto las Órdenes de Compra enviadas desde [4] Compras (etiqueta '🛒 Orden de Compra OC-PO') como los DTE del Buzón Fiscal llegan a '📦 RECEPCIONES BODEGA (OC & DTE)'. Las entradas de compra ('📥 Entrada Compra (+Stock)') admiten conteo real en andén incluso '0' para activar faltantes (3-Way Match). Las Notas de Crédito ('DTE-05') NO son recepciones de compra: pueden ser Descuento No Inventariable ('Omitir'), Ajuste de Costo sin mover stock ('💲 Solo Descuento') o Devolución Física hacia el proveedor ('↩️ Devolución Física', donde 'Cant. Física a Devolver' siempre debe ser mayor a 0).",
                    "bg": "FFFBEB", "border": "D97706"
                },
                "description": (
                    "Procedimiento obligatorio para validar físicamente entregas de proveedores en muelle y tratar correctamente las Notas de Crédito (DTE-05):"
                ),
                "steps": [
                    "Ingresar a [3] Inventario (/app/inventario) y pulsar el botón [📦 RECEPCIONES BODEGA (OC & DTE)] o la alerta ámbar superior [📦 Abrir Bandeja de Recepción Física ➔]. (Al venir desde Compras [4] vía [📦 Validar en Bodega [3] ➔], la vista mantiene la barra del Workspace y resalta su OC arriba como 'PASO 1 DE 2' sin abrir el modal de golpe).",
                    "En el filtro 'Pendiente Bodega', utilizar si lo desea el filtro rápido de origen ('Todos | 🛒 Órdenes OC-PO | 📧 Facturas DTE'); las compras OC-PO aparecen siempre priorizadas arriba. Hacer clic en [📦 Validar Conteo Físico OC] (para OC-PO) o [📦 Confirmar Bodega & Kardex] (para DTE).",
                    "Completar en la barra superior del modal (PASO 2 DE 2) 'Responsable de Bodega', 'Almacén / Bodega Destino' y 'Observaciones de Conteo Físico'.",
                    "Si el documento es una ENTRADA DE COMPRA (OC-PO, DTE-03, DTE-01 o DTE-04): homologar cada línea usando el buscador predictivo 'SKU INTERNO NYTEX *' (escribir cualquier letra, número de SKU o parte del nombre del producto y seleccionar con clic o ↑ ↓ Enter) o pulsar [➕ Crear SKU Nuevo en Catálogo], ajustar el 'Factor Conversión (1 = N unidades)' y digitar en 'Cant. Física Recibida' exactamente lo que llegó al andén (si la entrega es incompleta o no llegó una partida, digitar la cantidad real menor o incluso '0' para activar el control de faltantes 3-Way Match).",
                    "Si el documento es una NOTA DE CRÉDITO (DTE-05) — elegir el camino correcto según su naturaleza: (A) Descuento comercial general no inventariable (ej. 'DCTO.POR VOLUMEN EN COMPRA', pronto pago o bonificación): NO crear un SKU falso; usar el botón [🚫 Omitir Recepción Completa (No Inventariable)] en el aviso automático del modal (o [Omitir] en la tarjeta), ya que [12] Contabilidad y [9] CxP ya aplicaron la rebaja financiera. (B) Descuento aplicable al costo de un producto existente sin mover unidades: elegir arriba [💲 Solo Descuento / Ajuste de Precio (Sin mover unidades)], buscar y vincular el SKU real existente y confirmar (solo ajusta el CPP). (C) Devolución física real de mercadería al proveedor: elegir [↩️ Devolución Física de Mercadería], vincular el SKU existente y digitar en 'Cant. Física a Devolver' una cantidad estrictamente mayor a '0' (requiere stock suficiente en Kardex).",
                    "Revisar la simulación en vivo en 'IMPACTO EN KARDEX (CPP)', marcar la casilla obligatoria [☑ Confirmo que revisé y conté físicamente los productos y cantidades en Bodega [3]] (sin marcarla el botón queda deshabilitado) y pulsar [✅ Confirmar Conteo Físico → Kardex, CxP y Contabilidad] (o [✅ Confirmar Recepción y Actualizar Kardex]). Al finalizar, la vista cambia automáticamente a 'Aplicado a Kardex' (o 'Parcial') mostrando el comprobante verde post-confirmación con los folios generados y el acceso directo [💳 Ir a CxP [9]] — provisionando siempre el saldo pendiente (incluso en OC al Contado) hasta su pago real en Tesorería [10]."
                ],
                "table": {
                    "widths": [1.7, 1.8, 1.3, 1.7],
                    "headers": ["Tipo de Documento", "Modo en el Modal", "¿Admite Cantidad 0?", "Acción Correcta en Bodega"],
                    "data": [
                        ["Compra OC-PO / DTE-03 / DTE-01 / DTE-04", "📥 Entrada Compra (+Stock)", "Sí (activa faltante 3-Way Match en DTE / backorder en OC)", "Digitar en 'Cant. Física Recibida' exactamente lo contado en andén."],
                        ["Nota Crédito DTE-05 (Descuento general ej. DCTO. volumen)", "💡 Descuento no inventariable", "No mueve inventario", "Pulsar [🚫 Omitir Recepción Completa] (no crear SKU falso; CxP/Contab. ya rebajaron)."],
                        ["Nota Crédito DTE-05 (Descuento sobre SKU existente)", "💲 Solo Descuento / Ajuste de Precio", "Sin mov. físico (±0)", "Vincular al SKU real existente para reducir únicamente su CPP."],
                        ["Nota Crédito DTE-05 (Devolución física de cajas)", "↩️ Devolución Física (-Stock)", "No (debe ser > 0)", "Digitar en 'Cant. Física a Devolver' las unidades reales entregadas al proveedor."]
                    ]
                }
            },
            {
                "title": "Resolución de Recepciones Parciales y Faltantes (Backorder / Nota de Crédito)",
                "callout": {
                    "title": "DOS CAMINOS LIMPIOS PARA CERRAR FALTANTES SIN DESCUADRES",
                    "text": "Cuando una recepción de compra queda en estado 'Parcial (Con Faltante)', el sistema nunca infla el stock ni cobra lo que no llegó. Desde la pestaña 'Parcial (Con Faltante)' se resuelve con entrega complementaria o cierre definitivo.",
                    "bg": "FFF1F2", "border": "E11D48"
                },
                "description": (
                    "Cuando el proveedor responde por las unidades faltantes de una Orden de Compra o de un DTE de compra:"
                ),
                "steps": [
                    "Abrir la pestaña [Parcial (Con Faltante)] dentro de la bandeja de Recepciones Bodega.",
                    "Camino A — Llega entrega complementaria: pulsar [📥 Recibir Faltante Pendiente], digitar las unidades recibidas hoy y confirmar. En OC-PO el sistema suma al Kardex (CPP), emite póliza complementaria cuadrada, incrementa el saldo en CxP [9] y cierra la OC como 'Recibida en Almacén' al llegar al 100%; en DTE revierte la cuenta puente 1104-09 y libera CxP.",
                    "Camino B — No llegará el saldo restante: en OC-PO pulsar [🚫 Cerrar Saldo Faltante OC] para cerrar el backorder sin alterar Kardex ni CxP (ya que solo se provisionó lo recibido); en DTE pulsar [↩️ Cerrar con Nota de Crédito DTE-05] para liquidar 1104-09 y descontar la NC en CxP sin rebajar el Kardex.",
                    "Si una entrega de OC se rechaza por completo en andén antes de ingresar al stock, pulsar [Rechazar] en 'Pendiente Bodega'; la OC volverá a [4] Compras con estado 'Rechazada en Bodega'."
                ]
            },
            {
                "title": "Indicador de Productos Facturados en Negativo y Regularización Automática al Ingresar Compra / DTE",
                "callout": {
                    "title": "REGULARIZACIÓN AUTOMÁTICA FIFO AL INGRESAR COMPRA, DTE O ENTRADA EN BODEGA",
                    "text": "Todo SKU vendido o facturado sin existencias previas en [1] Ventas aparece automáticamente en el botón carmesí '🔴 FACTURADOS EN NEGATIVO (N)', en la 5ª tarjeta KPI y en el filtro '🔴 Solo Stock Negativo'. Al recibir la factura DTE, Orden de Compra (OC-PO) o entrada directa en almacén, el sistema compensa el saldo negativo exacto (ej. -5 + 12 = +7), adopta el costo real de compra en CPP sin distorsiones y registra la variación de costo en el historial.",
                    "bg": "FFF1F2", "border": "E11D48"
                },
                "description": (
                    "Control integral para monitorear en tiempo real los productos facturados en negativo (cuando la mercadería física llegó antes que la factura del proveedor) y auditar su regularización automática:"
                ),
                "steps": [
                    "Acceder al Monitor de Negativos en [3] Inventario pulsando el botón superior [🔴 FACTURADOS EN NEGATIVO (N)], la alerta roja superior [🔴 Ver Monitor de SKUs en Negativo ➔], la 5ª tarjeta KPI [Facturados en Negativo] o desde los badges rojos en vivo en la cabecera de [1] Ventas y [4] Compras.",
                    "En el panel superior del Monitor revisar los 4 KPIs ejecutivos: 'SKUs en Negativo Ahora', 'Unidades por Regularizar (-X)', 'Ventas Pendientes de Ajuste' y 'Ajustes Regularizados (con Variación de Costo USD)'. Desde allí mismo también se puede alternar el permiso global [⚠️ Facturar en Negativo: ACTIVADO / 🔒 DESACTIVADO].",
                    "En la sub-pestaña [🔴 SKUs en Negativo Pendientes de Ajuste], inspeccionar cada producto con su saldo negativo total y por sucursal (ej. Sucursal Central: -5 unidades) y la tabla de Órdenes / Facturas exactas (SO-2026-XXX y FAC-2026-XXXX) que originaron el déficit junto con el costo estimado al vender.",
                    "Regularización automática (3 vías posibles): (A) Pulsar [📥 Ajustar con Factura / OC] para confirmar en 'Recepciones Bodega' la factura DTE-03/01 o la Orden de Compra (PO) del proveedor; (B) Resolver una entrega de faltante pendiente ('Recibir Faltante Pendiente'); o (C) Pulsar [➕ Ingreso Directo (+déficit)] para precargar automáticamente el modal de entrada con el SKU, sucursal y cantidad exacta a regularizar.",
                    "Resultado automático y auditoría: El motor FIFO prioriza la sucursal afectada, suma desde el saldo negativo real (ej. -5 + 12 = +7), cambia el estado de 'Stock Negativo' a 'Óptimo'/'Bajo Stock', actualiza el CPP limpiamente al costo real de compra (al venir de stock <= 0), marca entregas parciales como 'Parcialmente Regularizado' y al cubrir el 100% mueve el registro a la sub-pestaña [✅ Historial de Regularizaciones] con el documento regularizador (PO/DTE), costo estimado vs. costo real y trazabilidad en [📜 Kardex] (SALIDA_VENTA_NEGATIVO → ENTRADA_COMPRA_PO / ENTRADA_DTE)."
                ],
                "table": {
                    "widths": [1.7, 1.5, 3.3],
                    "headers": ["Evento / Estado", "Efecto en Stock y CPP", "Registro en Monitor y Kardex"],
                    "data": [
                        ["Venta / Factura en Negativo ([1] Ventas)", "Stock baja a negativo real por sucursal (ej. 0 → -5); estado 'Stock Negativo'.", "Kardex SALIDA_VENTA_NEGATIVO + pendiente en Monitor con SO-XXXX y FAC-XXXX enlazada."],
                        ["Ingreso Parcial (ej. +2 de -5)", "Stock pasa de -5 → -3; sigue en 'Stock Negativo'.", "Evento actualizado a 'Parcialmente Regularizado' (regularizedQty: 2, pendingQty: 3)."],
                        ["Ingreso Total vía OC-PO / DTE / Directo (ej. +10 @ $2.50)", "Stock pasa de -3 → +7 ('Óptimo'); CPP adopta $2.50 limpio sin distorsión.", "Evento pasa a 'Regularizado' en Historial con documento origen y variación de costo."],
                        ["Anulación de Orden en Negativo no facturada", "Reintegra stock a la sucursal (ej. -4 → 0).", "Cierra automáticamente el pendiente en el Monitor de Negativos."]
                    ]
                }
            },
            {
                "title": "Alta de Artículos (SKUs), Carga Masiva CSV, Ajustes y Kits/Canastas Promocionales",
                "callout": {
                    "title": "ESTANDARIZACIÓN DE CÓDIGOS, PRECIOS Y TRAZABILIDAD DE CANASTAS MULTI-SKU",
                    "text": "Todo SKU soporta Costo Unitario ($), Precio de Venta ($), Stock Inicial, Stock Mínimo (Reorden) y Stock Máximo. Además, el motor de Kits/Canastas permite agrupar múltiples SKUs en un solo código promocional y desarmar sobrantes devolviendo el stock exacto con trazabilidad permanente.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Administración del catálogo maestro de inventario, búsqueda predictiva, carga en lote, armado/desarmado de canastas promocionales y consulta de trazabilidad en el Kardex:"
                ),
                "steps": [
                    "Para crear un artículo individual, hacer clic en [+ NUEVO SKU / PRODUCTO] y completar: Código SKU, Nombre, Categoría (Materia Prima, Insumo Químico, Producto Terminado o Inventario para Vender), Unidad, Stock Inicial, Stock Mínimo (Alerta de Reorden), Stock Máximo, Costo Unitario ($ USD), Precio de Venta ($ USD) y Sucursal/Rack.",
                    "Para localizar rápidamente entre miles de productos, utilizar la barra de búsqueda predictiva superior (filtra en tiempo real por código SKU, nombre o rack), combinada con los filtros de Categoría y Estado.",
                    "Para importaciones masivas, utilizar [📂 CARGA BATCH (CSV)] pegando filas desde Excel o subiendo un archivo CSV/TSV; para entradas directas o mermas justificadas, emplear [+ Entrada] o [- Merma] sobre el renglón del SKU.",
                    "Para promociones o canastas compuestas por varios productos (ej. 10 o 20 SKUs en una sola canasta), usar [🧺 ARMAR KIT / CANASTA]: definir nombre de promoción, código SKU de canasta, cantidad a armar y sus SKUs componentes; al confirmar descuenta automáticamente los SKUs individuales y crea el SKU de canasta listo para vender. Si sobran canastas al cierre de campaña, usar [🔓 Desarmar Kit] (con opción de eliminar el SKU de canasta) para retornar el stock exacto a cada SKU individual, conservando el historial permanente en [📋 Historial Kits] para reutilizar recetas en futuras promociones.",
                    "Para auditar el historial completo de movimientos (incluyendo ENTRADA_COMPRA_PO, ENTRADA_DTE, AJUSTE_COSTO_DTE, ARMADO_KIT y DESARMADO_KIT) y variaciones de CPP, pulsar [📜 Kardex] sobre cualquier artículo."
                ],
                "table": {
                    "widths": [1.8, 1.4, 3.3],
                    "headers": ["Parámetro SKU", "Tipo", "Efecto Operativo"],
                    "data": [
                        ["Código SKU", "Alfanumérico", "Identificador único para Compras [4], Ventas [1], Producción [5], CRM [2] y Kardex."],
                        ["Precio de Venta ($)", "Monetario", "Se sincroniza automáticamente en cotizaciones CRM [2], Ventas [1] y CxC [8]."],
                        ["Stock Mínimo / Máximo", "Numérico", "Dispara alerta 'Bajo Stock', alimenta ROP [4.1] y previene sobreinventario."],
                        ["Costo Promedio (CPP)", "Calculado (4 dec.)", "Se recalcula automáticamente tras cada confirmación física o ajuste de costo en bodega (Art. 142-A C.T.)."],
                        ["Canasta / Kit Multi-SKU", "Compuesto", "Consolida stock de N SKUs en un producto vendible y permite desarmado reversible con trazabilidad histórica."]
                    ]
                }
            }
        ],
        "governance_text": (
            "El personal de almacén valida cantidades físicas y ubicaciones pero no puede emitir Órdenes de Compra ni manipular "
            "facturas en CxP. Asimismo, el comprador en [4] Compras no puede auto-recibir mercancía sin la confirmación física de Bodega [3]."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Almacén", "Permisos Operativos", "Controles de Seguridad"],
            "data": [
                ["Auxiliar de Almacén", "Consultar Stock, Apoyar Conteos Físicos", "Sin permiso para autorizar salidas ni editar costos."],
                ["Jefe de Bodega", "Confirmar Recepciones OC/DTE, Resolver Faltantes, Armar/Desarmar Kits, Ajustes < $500", "Responsable legal del conteo físico y exactitud del Kardex."],
                ["Contador de Costos", "Auditar Kardex, Revisar CPP y Cuenta 1104-09", "Verifica conciliación diaria entre Kardex [3] y Balance [12]."],
                ["Auditor Interno", "Conteos Cíclicos Ciegos y Bitácora Inmutable", "Supervisión independiente con trazabilidad por usuario y fecha ISO."]
            ]
        },
        "golden_rules": (
            "1. Cero ingresos sin conteo físico: Toda OC enviada desde [4] Compras debe confirmarse en '📦 RECEPCIONES BODEGA (OC & DTE)' tras verificar físicamente la descarga.\n"
            "2. Kardex inmutable: Ningún movimiento puede borrarse; toda corrección genera contra-asiento auditable.\n"
            "3. Distinguir compras (DTE-03/OC-PO) de Notas de Crédito (DTE-05): En entradas de compra nunca usar 'Omitir línea' para faltantes — digitar '0' en 'Cant. Física Recibida' para activar el 3-Way Match. En cambio, en Notas de Crédito DTE-05 por descuentos generales no físicos (ej. 'DCTO.POR VOLUMEN EN COMPRA'), usar [🚫 Omitir Recepción Completa] para no crear SKUs falsos, o [💲 Solo Descuento] si ajusta el CPP de un SKU existente.\n"
            "4. Regularización oportuna de SKUs en negativo: Todo artículo facturado sin stock en [1] Ventas permanece visible en rojo en '🔴 FACTURADOS EN NEGATIVO' hasta ingresar su factura de compra (DTE/OC) o entrada en almacén, momento en que el stock y el CPP se regularizan automáticamente."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[4] Compras", "Enviar OC a Bodega", "[3] Inventario", "Encola la OC en 'Pendiente Bodega' (REC-PO-...) sin alterar stock ni contabilidad aún."],
                ["[3] Inventario", "Confirmar Conteo Físico OC", "[9] CxP & [12] Contab.", "Suma solo lo contado al Kardex (CPP), regulariza automáticamente SKUs en negativo, crea CxP exacta y póliza cuadrada; si falta mercancía deja backorder."],
                ["[4] / [12] Buzón DTE", "DTE Inventariable Contabilizado", "[3] Inventario", "Encola recepción DTE en Bodega; al confirmar regulariza SKUs negativos y si detecta faltante activa cuenta 1104-09 y retención en CxP [9]."],
                ["[1] Ventas", "Facturación / Despacho (Normal o en Negativo)", "[3] Inventario", "Disminuye existencias físicas por sucursal en Kardex; si queda < 0 enciende el Monitor de Negativos y enlaza FAC-XXXX para ajuste automático al ingresar la compra."],
                ["[17] WMS", "Picking y Alistamiento", "[3] Inventario", "Sincroniza la preparación en rampa o domicilio con el stock disponible."]
            ]
        }
    },
    {
        "num": "4",
        "name": "Compras y Abastecimiento",
        "folder_name": "Modulo 4 NyTEX Compras y Abastecimiento",
        "phase_label": "Fase 1: Starter (Núcleo Operativo Básico)",
        "phase_dir": "Fase 1 Starter",
        "macro_area": "Área 2: Cadena de Suministro",
        "circuit": "Procure-to-Pay (P2P) + Buzón DTE Compartido (Zero-Touch)",
        "subtitle": "Ciclo Integral de Abastecimiento: Órdenes de Compra (PO) con Validación Física en Bodega [3], Buzón DTE de Proveedores Compartido con Contabilidad [12] y Protección Anti-Duplicidad Estricta",
        "entities": "Órdenes de Compra (PO-2026-XXX), Partidas de Insumos, Recepciones en Bodega (REC-PO), Buzón DTE Compartido (JSON/PDF), Facturas CxP y Pólizas Contables",
        "routes": "/app/compras, /app/workspace?phase=4&mod=compras, /app/circuito-fase1",
        "interconnections_summary": (
            "• [6] Business Partners: Buscador predictivo letra a letra / número a número (nombre, código o NIT) que precarga automáticamente las condiciones de pago del proveedor (Crédito 15/30/45/60/90 días o Contado), siendo además editables por cada Orden de Compra.\n"
            "• [3] Inventario / Bodega: Flujo obligatorio de 2 pasos con segregación estricta — Compras envía la OC a '📦 RECEPCIONES BODEGA (OC & DTE)', Bodega ve la tarjeta destacada (PASO 1 DE 2), valida cantidades con casilla obligatoria de conteo físico (PASO 2 DE 2) y recibe comprobante inmediato con enlace directo a CxP [9].\n"
            "• [12] Contabilidad (Buzón DTE Compartido): Ambos módulos operan el mismo Buzón DTE de correo IMAP / carga JSON-PDF con sincronización en tiempo real y bloqueo anti-duplicidad (HTTP 409). Al validar una OC en Bodega se asienta Póliza de Provisión (Diario) a la subcuenta auxiliar del proveedor (2101-01-XX).\n"
            "• [9] CxP & [10] Tesorería: Al confirmar Bodega una OC (sea Crédito o Contado), CxP [9] provisiona SIEMPRE el saldo pendiente real ('Al Corriente' en Crédito o 'Por Vencer' / 'Contado (Pago Inmediato)' en Contado). Bodega nunca auto-liquida pagos ni toca bancos: solo Finanzas/Tesorería [10] dispersa fondos mediante '💳 Programar Pago', cancelando la subcuenta 2101-01-XX."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [4] en el Circuito Procure-to-Pay (P2P)",
            "2. Ecosistema de Integración Transaccional en Tiempo Real (Segregación de Funciones)",
            "3. Estructura de Pantallas: Pestaña Órdenes de Compra (PO) y Pestaña Buzón DTE Correo",
            "4. Procedimiento Operativo N° 1: Creación y Emisión de Orden de Compra (PO)",
            "5. Procedimiento Operativo N° 2: Flujo de 2 Pasos — Envío a Bodega [3] y Validación Física (Completa o Parcial)",
            "6. Procedimiento Operativo N° 3: Buzón DTE de Proveedores en Compras [4] (Correo IMAP, Carga JSON/PDF y Anti-Duplicidad)",
            "7. Tratamiento Transaccional: Compras a Crédito vs. Compras al Contado y Dispersión Real en CxP / Tesorería",
            "8. Matriz de Integración con [3] Inventario, [6] Business Partners, [9] CxP, [10] Tesorería y [12] Contabilidad",
            "9. Políticas de Segregación de Funciones, Control Anti-Duplicidad y Gobernanza"
        ],
        "executive_summary": (
            "El Módulo [4] NyTEX Compras & Abastecimiento gestiona el ciclo de aprovisionamiento completo dentro del circuito "
            "Procure-to-Pay (P2P), integrando en tiempo real las compras con Proveedores ([6] Business Partners), Recepción Física "
            "en Almacenes e Inventarios ([3] Bodega & Kardex), Finanzas ([9] CxP y [10] Tesorería) y Contabilidad automática ([12]).\n\n"
            "Incorpora dos pilares modernos de control interno: (1) Segregación estricta de funciones en 2 pasos, donde Compras "
            "envía la Orden de Compra a Bodega [3] para conteo físico real (con verificación física obligatoria y comprobante "
            "post-confirmación) antes de mover inventario o generar pasivos pendientes en CxP [9]; y "
            "(2) el Buzón DTE de Proveedores integrado directamente en Compras —compartido al 100% con Contabilidad [12]— con "
            "protección anti-duplicidad infalible para recibir facturas electrónicas JSON/PDF desde el correo sin duplicar registros."
        ),
        "purpose_detail": (
            "El módulo asegura que toda adquisición esté respaldada por una Orden de Compra autorizada o por un Documento "
            "Tributario Electrónico (DTE) fiscalmente validado. Al precargar automáticamente las condiciones de pago registradas "
            "en Business Partners [6] (con opción de ajustarlas para una OC específica) y ofrecer buscadores predictivos letra a "
            "letra y número a número para proveedores e insumos, agiliza la emisión sin sacrificar control interno.\n\n"
            "Gracias al enlace bidireccional con [3] Inventario, [9] CxP y [12] Contabilidad (manteniendo siempre la navegación "
            "dentro del Workspace Integrado), tanto Compras como Contabilidad pueden sincronizar el correo IMAP receptor o cargar "
            "archivos DTE con la certeza matemática de que ningún comprobante podrá contabilizarse dos veces ni pagarse sin "
            "dispersión real en Tesorería [10]."
        ),
        "without_module_impact": (
            "Prescindir de un módulo de compras con segregación de funciones y control anti-duplicidad ocasiona:\n"
            "1. Existencias fantasma y pagos indebidos cuando compras da por recibida mercancía que Bodega no contó físicamente.\n"
            "2. Descuadres bancarios si Bodega marca como pagadas compras de contado sin pasar por dispersión real en Tesorería [10].\n"
            "3. Doble contabilización de facturas DTE cuando Compras y Contabilidad procesan el mismo correo de forma aislada.\n"
            "4. Falta de trazabilidad entre lo ordenado (PO), lo recibido en andén (Kardex), lo provisionado (CxP) y lo pagado (Tesorería)."
        ),
        "ecosystem_context": (
            "Dentro del Ecosistema de Integración Transaccional en Tiempo Real, [4] Compras opera en sincronía viva con [3] Inventario "
            "(validación física obligatoria), [6] Business Partners (datos maestros y condiciones de pago), [9] CxP (provisión de saldo "
            "pendiente Crédito y Contado), [10] Tesorería (dispersión bancaria real) y [12] Contabilidad (pólizas automáticas cuadradas y Buzón DTE compartido)."
        ),
        "circuit_diagram": (
            "+---------------------------------------------------------------------------------------------------+\n"
            "|       CIRCUITO P2P CON SEGREGACIÓN DE FUNCIONES (COMPRAS ➔ BODEGA ➔ CxP ➔ TESORERÍA)            |\n"
            "+---------------------------------------------------------------------------------------------------+\n"
            "|  VÍA A (OC): [4] Crear PO ➔ [4] Enviar a Bodega ➔ [3] Conteo Físico (Paso 1 y Paso 2)            |\n"
            "|               └─> [3] Kardex (CPP) + [12] Póliza Provisión (2101-01-XX) + [9] CxP Pendiente      |\n"
            "|                   └─> [9] CxP 'Programar Pago' ➔ [10] Tesorería (-Banco) + [12] Póliza Egreso    |\n"
            "|  VÍA B (DTE): Correo IMAP / JSON-PDF en [4] Compras ó [12] Contabilidad (Anti-Duplicidad UUID)    |\n"
            "|               └─> [12] Póliza + [9] CxP + [3] Bandeja Bodega (Cruce automático contra OC previa)  |\n"
            "+---------------------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla principal (/app/compras o dentro del Workspace Integrado) presenta la insignia oficial 'Módulo [4] NyTEX Compras & Abastecimiento', "
            "accesos rápidos que preservan la barra lateral del Workspace hacia [📦 Recepciones Bodega [3]] (con contador de órdenes esperando conteo), "
            "el indicador rojo en vivo [🔴 N SKU(s) en Negativo (-X)] (visible automáticamente cuando existen productos facturados sin stock en [1] Ventas que requieren ingreso prioritario de compra/DTE, enlazado directo al Monitor de [3] Inventario), "
            "[Ver CxP Proveedores [9]], [Ver Contabilidad [12]] y el botón azul [+ NUEVA ORDEN DE COMPRA (PO)].\n\n"
            "Debajo de la cabecera se organizan dos pestañas operativas sincronizadas en vivo:\n"
            "• Pestaña 1 — [🛒 Órdenes de Compra (PO)]: 4 tarjetas KPI (Órdenes Emitidas, En Tránsito / Bodega, Validadas en Almacén y Monto Total Compras), "
            "aviso de Segregación de Funciones 3-Way Match y tabla de órdenes con acciones de circuito y visor de Partidas/Póliza.\n"
            "• Pestaña 2 — [📥 Buzón DTE Correo (Proveedores)]: Consola completa del Buzón Fiscal compartida con [12] Contabilidad "
            "(configuración IMAP, carga múltiple JSON/PDF, sincronización en vivo, simulador 11 DTE MH, cuarentena, reglas y sub-pestaña Bodega & Kardex).\n"
            "Todas las acciones muestran una notificación flotante fija en la esquina inferior derecha (idéntica a Contabilidad [12] e Inventario [3]) visible en cualquier punto del scroll."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica de Compras", "Fórmula / Indicador", "Objetivo de Negocio"],
            "data": [
                ["Órdenes Emitidas", "Count(Total Órdenes PO)", "Volumen histórico y mensual de requisiciones contratadas"],
                ["En Tránsito / Bodega", "Count(Aprobadas + Pendiente Bodega + Parciales)", "Seguimiento activo de embarques y órdenes esperando conteo físico"],
                ["Validadas en Almacén", "Count(Estado = 'Recibida en Almacén')", "Órdenes verificadas físicamente al 100% en [3] Bodega"],
                ["Monto Total Compras", "Σ Importe Total Contratado (USD)", "Control presupuestario del pasivo y gasto comprometido con proveedores"]
            ]
        },
        "procedures": [
            {
                "title": "Creación y Emisión de Orden de Compra (PO)",
                "callout": {
                    "title": "BUSCADOR PREDICTIVO Y CONDICIONES DE PAGO EDITABLES POR OC",
                    "text": "Tanto el selector de Proveedor como los selectores de Insumos/SKU integran búsqueda predictiva instantánea letra a letra y número a número (por nombre, código, NIT o categoría). Al elegir proveedor, 'Condiciones de Pago' se precarga automáticamente desde Business Partners [6], pero puede ajustarse libremente para esa Orden de Compra puntual (Contado, Crédito 15/30/45/60/90 días).",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Formaliza la compra de materias primas, insumos químicos o mercadería de reventa frente a un proveedor homologado:"
                ),
                "steps": [
                    "En la pestaña [🛒 Órdenes de Compra (PO)], hacer clic en el botón superior derecho [+ NUEVA ORDEN DE COMPRA (PO)].",
                    "En 'PROVEEDOR (BUSINESS PARTNER)', abrir el buscador predictivo y escribir cualquier letra o número (nombre, código BP/PRV o NIT) para filtrar y seleccionar al proveedor (con clic o teclas ↑ ↓ Enter).",
                    "Revisar el campo 'CONDICIONES DE PAGO': el sistema precarga automáticamente el plazo maestro del Business Partner [6] (mostrando debajo la referencia del proveedor), y permite cambiarlo para esa OC puntual (Contado Pago Inmediato, Crédito 15 días, Neto 30 días, Crédito 45/60/90 días).",
                    "Seleccionar la 'FECHA PROMETIDA DE ENTREGA' en el calendario.",
                    "En 'INSUMOS Y MATERIAS PRIMAS A SOLICITAR', usar el buscador predictivo de SKU (escribiendo código, número o nombre del insumo; precarga descripción y costo de referencia), digitar Cantidad y verificar/ajustar el Costo Unitario ($). Use [+ Agregar Insumo] para añadir múltiples líneas o [✕] para retirar una fila.",
                    "Revisar el resumen financiero automático (Subtotal, IVA 13% y Total en USD) y hacer clic en [Emitir Orden de Compra].",
                    "La orden queda registrada con folio consecutivo (ej. PO-2026-006) en estado azul 'Aprobada' sin afectar aún inventario, CxP ni contabilidad."
                ]
            },
            {
                "title": "Flujo en 2 Pasos: Envío a Bodega [3], Conteo Físico Obligatorio y Pago Real en CxP [9]",
                "callout": {
                    "title": "SEGREGACIÓN ESTRICTA: COMPRAS ENVÍA ➔ BODEGA VALIDA ➔ CxP/TESORERÍA PAGA",
                    "text": "Al pulsar '📤 Enviar a Bodega (Validación Física)', ni el inventario, ni CxP ni Contabilidad cambian aún. Cuando Bodega confirma físicamente (tras marcar la casilla obligatoria de verificación física), tanto las compras a Crédito como las de Contado generan su pasivo pendiente en CxP [9] sin marcarse liquidadas: solo Finanzas/Tesorería [10] ejecuta el desembolso bancario real.",
                    "bg": "EFF6FF", "border": "2563EB"
                },
                "description": (
                    "Secuencia completa y auditada desde el despacho de la orden hasta su validación física y pago efectivo:"
                ),
                "steps": [
                    "Paso 1 (En Compras [4]): Localizar la orden en estado 'Aprobada' y pulsar [📤 Enviar a Bodega (Validación Física)]. La orden cambia a estado ámbar 'Pendiente Recepción Bodega' con folio de recepción (REC-PO-2026-XXXX) y botón [📦 Validar en Bodega [3] ➔]. Aún no hay cambios en stock, CxP ni contabilidad.",
                    "Paso 2 — Llegada a Bodega [3] (PASO 1 DE 2): Al hacer clic en [📦 Validar en Bodega [3] ➔] (manteniendo el menú del Workspace Integrado), el sistema abre [3] Inventario → 'Bandeja de Recepciones Bodega' con su OC resaltada en primer lugar (borde ámbar y guía 'PASO 1 DE 2') y filtro de origen ('Todos | 🛒 Órdenes OC-PO | 📧 Facturas DTE'), sin abrir el modal de golpe para evitar confirmaciones accidentales.",
                    "Paso 3 — Conteo Físico Obligatorio (PASO 2 DE 2): El Jefe de Bodega pulsa [📦 Validar Conteo Físico OC], revisa en andén los productos, ajusta 'Cant. Física Recibida' si llegó incompleto, marca la casilla obligatoria [☑ Confirmo que revisé y conté físicamente los productos y cantidades en Bodega [3]] (sin marcarla el botón permanece deshabilitado) y pulsa [✅ Confirmar Conteo Físico → Kardex, CxP y Contabilidad].",
                    "Paso 4 — Comprobante Inmediato Post-Confirmación: Al concluir, la bandeja cambia automáticamente a 'Aplicado a Kardex' (o 'Parcial (Con Faltante)') manteniendo visible su propia OC recién validada (sin saltar a otros DTE pendientes) y despliega un comprobante verde con unidades ingresadas al Kardex, folio CxP generado, póliza contable y el botón directo [💳 Ir a CxP [9]].",
                    "Paso 5 — Impacto según entrega: Si llegó el 100%, la OC pasa a 'Recibida en Almacén' con Kardex (CPP), Póliza de Provisión (Diario contra 2101-01-XX) y pasivo pendiente en CxP [9]. Si hubo faltante, la OC pasa a 'Recibida Parcial (Con Faltante)' provisionando ÚNICAMENTE lo recibido y habilitando [⚠️ Resolver Faltante en Bodega].",
                    "Paso 6 — Pago Real en CxP [9] / Tesorería [10]: En [9] CxP, las OC a Crédito aparecen como 'Al Corriente' y las OC de Contado aparecen como 'Por Vencer' con etiqueta 'Contado (Pago Inmediato)' y saldo íntegro pendiente. Solo cuando Finanzas pulsa [💳 Programar Pago] se descuenta el banco en Tesorería [10], se emite la Póliza de Egreso debitando la misma subcuenta 2101-01-XX y la factura pasa a 'Pagada'."
                ]
            },
            {
                "title": "Buzón DTE de Proveedores Compartido (Compras [4] ↔ Contabilidad [12]) con Anti-Duplicidad",
                "callout": {
                    "title": "OPERACIÓN COMPARTIDA CON BLOQUEO ANTI-DUPLICIDAD INFALIBLE (HTTP 409)",
                    "text": "Tanto Compras [4] como Contabilidad [12] pueden sincronizar el correo IMAP o subir archivos JSON/PDF de DTE. El motor normaliza UUID y Número de Control y valida contra Buzón DTE, CxP, Pólizas y Órdenes de Compra ya facturadas para impedir cualquier duplicación.",
                    "bg": "EEF2FF", "border": "4F46E5"
                },
                "description": (
                    "Permite al equipo de Compras recibir, validar y auditar directamente los DTE enviados por proveedores al correo corporativo asignado:"
                ),
                "steps": [
                    "Hacer clic en la pestaña [📥 Buzón DTE Correo (Proveedores)] dentro del Módulo [4] Compras.",
                    "Si aún no está configurado el correo receptor, pulsar [✉️ Configurar Correo Receptor] para enlazar la cuenta IMAP (Gmail, Outlook, Yahoo o servidor propio); la configuración es compartida automáticamente con Contabilidad [12].",
                    "Pulsar [🔄 Sincronizar Correo IMAP] para leer las facturas nuevas llegadas al correo, o usar [📎 Subir JSON / PDF DTE] para cargar uno o múltiples archivos directamente. Al concluir aparecerá la notificación flotante verde en la esquina inferior derecha con el resumen exacto.",
                    "Cada DTE válido se clasifica automáticamente (Inventario vs. Gasto), genera su registro en CxP [9], asienta su póliza cuadrada en Contabilidad [12], muestra la insignia de origen [📍 Compras [4]] y envía los ítems inventariables a la sub-pestaña [📦 Bodega & Kardex].",
                    "Control Anti-Duplicidad: Si un DTE ya fue cargado o sincronizado desde Contabilidad [12] (o desde Compras [4]), cualquier intento repetido —incluso con UUID en minúsculas o doble clic en Cuarentena— es bloqueado al instante con alerta roja (HTTP 409) indicando qué módulo, póliza y CxP ya lo registró.",
                    "Cruce preventivo contra OC: Si llega un DTE que hace referencia a una Orden de Compra (ej. PO-2026-002) que ya fue validada y contabilizada por Bodega, el sistema lo retiene automáticamente en 'Cuarentena' con aviso explícito para evitar doble contabilización."
                ]
            }
        ],
        "governance_text": (
            "NyTEX aplica segregación de funciones técnica a nivel de base de datos: Compras [4] emite la orden y la despacha "
            "a recepción, Bodega [3] valida el conteo físico real (con verificación obligatoria) antes de generar stock y "
            "provisión de pasivo, CxP [9] / Tesorería [10] ejecuta el desembolso bancario real (tanto en Crédito como en Contado), "
            "y el Buzón DTE compartido entre Compras [4] y Contabilidad [12] garantiza unicidad absoluta por UUID y Número de Control."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Compras", "Permisos Asignados", "Restricciones de Gobernanza"],
            "data": [
                ["Comprador / Abastecimiento", "Emitir OC (con condición editable), Enviar a Bodega [3], Sincronizar Buzón DTE", "No puede sumar existencias físicas ni crear pasivos sin validación de Bodega [3]."],
                ["Jefe de Bodega [3]", "Contar físicamente OC/DTE (con check obligatorio), Confirmar Kardex, Resolver Faltantes", "Valida cantidades reales; no emite órdenes de compra ni auto-liquida pagos bancarios."],
                ["Contador / Auditor [12]", "Operar Buzón DTE Compartido, Aprobar Cuarentena, Auditar Pólizas 2101-01-XX", "Bloqueo anti-duplicidad compartido evita doble contabilización."],
                ["Analista CxP / Tesorería", "Programar y Dispersar Pagos (Crédito y Contado), Respetar Retenciones 3-Way Match", "Único responsable de descontar bancos en Tesorería [10] y cerrar pasivos."]
            ]
        },
        "golden_rules": (
            "1. Cero auto-recepción en Compras: Toda OC debe pasar por validación física explícita en Bodega [3] (marcando la casilla de conteo físico) antes de afectar Kardex, CxP y Contabilidad.\n"
            "2. Unicidad fiscal garantizada: Un mismo DTE (UUID / Número de Control) jamás puede contabilizarse dos veces aunque se opere desde Compras [4] y Contabilidad [12].\n"
            "3. Contado vs. Crédito con Segregación Financiera: Bodega [3] nunca marca pagada una OC ni afecta bancos. Las OC de Contado nacen en CxP [9] como 'Por Vencer' (Contado Pago Inmediato, 0 días, saldo íntegro pendiente) y las de Crédito como 'Al Corriente' (15/30/45/60/90 días); ambas se liquidan únicamente cuando Finanzas ejecuta [💳 Programar Pago] desde CxP [9] / Tesorería [10], cancelando la misma subcuenta auxiliar 2101-01-XX."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[4] Compras", "Enviar OC a Bodega", "[3] Inventario", "Encola OC en 'Pendiente Bodega' (REC-PO) resaltada como PASO 1 DE 2 sin alterar stock ni finanzas."],
                ["[3] Inventario", "Validación Física OC (Check Obligatorio)", "[4] / [9] / [12]", "Actualiza Kardex (CPP), asienta Póliza Diario (2101-01-XX), crea CxP pendiente ('Por Vencer' si Contado / 'Al Corriente' si Crédito) y muestra comprobante post-confirmación."],
                ["[9] CxP", "Programar Pago (Crédito o Contado)", "[10] Tesorería & [12]", "Descuenta cuenta bancaria real en Tesorería [10], asienta Póliza de Egreso (DEBE 2101-01-XX / HABER 1101-*) y marca la factura 'Pagada'."],
                ["[4] Compras", "Buzón DTE (IMAP / JSON)", "[12] Contab. & [9] CxP", "Contabiliza DTE al instante con control anti-duplicidad compartido y trazabilidad '📍 Compras [4]'."],
                ["[6] Partners", "Expediente Proveedor", "[4] Compras", "Hereda NIT, subcuenta contable 2101-01-XX y plazo de pago sugerido (editable en la OC)."]
            ]
        }
    },
    {
        "num": "8",
        "name": "Cuentas por Cobrar (CxC & Cartera)",
        "folder_name": "Modulo 8 NyTEX Cuentas por Cobrar",
        "phase_label": "Fase 1: Starter (Núcleo Operativo Básico)",
        "phase_dir": "Fase 1 Starter",
        "macro_area": "Área 4: Administración y Finanzas",
        "circuit": "Credit-to-Cash (C2C) / Order-to-Cash",
        "subtitle": "Gestión Integral de Cartera de Clientes, Límites de Crédito, Análisis de Antigüedad de Saldos (Aging), Aplicación de Cobranza Bancaria y Pólizas de Ingreso",
        "entities": "Documentos por Cobrar, Fichas de Cartera, Cobros Aplicados, Límites de Crédito y Antigüedad de Saldos",
        "routes": "/app/cxc, /app/circuito-fase1",
        "interconnections_summary": (
            "• [1] Ventas: Recepción automática de facturas a crédito y bloqueo de clientes morosos.\n"
            "• [10] Tesorería: Conciliación de depósitos bancarios contra saldos deudores de clientes.\n"
            "• [12] Contabilidad: Asiento automático de Póliza de Ingreso (Cargo a Bancos, Abono a Clientes y Cancelación de IVA por Cobrar).\n"
            "• [24] Modelos Predictivos: Alimentación del scoring de probabilidad de mora e incumplimiento."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [8] en la Salud Financiera",
            "2. Estructura de la Cartera de Clientes y Políticas de Crédito",
            "3. Estructura de Pantallas, Vistas Operativas y Reporte de Antigüedad (Aging)",
            "4. Procedimiento Operativo N° 1: Consulta y Auditoría de Saldos Pendientes de Cobro",
            "5. Procedimiento Operativo N° 2: Aplicación de Cobros Bancarios (Total y Parcial)",
            "6. Procedimiento Operativo N° 3: Gestión de Anticipos y Notas de Crédito de Clientes",
            "7. Procedimiento Operativo N° 4: Bloqueo Automático por Morosidad y Desbloqueo Gerencial",
            "8. Procedimiento Operativo N° 5: Generación y Consulta de Estados de Cuenta de Clientes",
            "9. Matriz de Integración con [1] Ventas, [10] Tesorería y [12] Contabilidad",
            "10. Gobernanza de Créditos, Segregación de Funciones y Control de Incobrables"
        ],
        "executive_summary": (
            "El Módulo [8] NyTEX Cuentas por Cobrar (CxC & Cartera) resguarda la liquidez de la empresa al asegurar que "
            "las ventas a crédito se conviertan efectivamente en dinero en el banco. Controla los vencimientos de facturas, "
            "los límites de crédito autorizados y la antigüedad de la deuda de cada cliente.\n\n"
            "Ofrece un tablero analítico en tiempo real que clasifica la cartera por rangos de vencimiento (Corriente, "
            "1 a 30 días, 31 a 60 días, 61 a 90 días y más de 90 días), permitiendo una gestión de cobro oportuna y profesional."
        ),
        "purpose_detail": (
            "Vender a crédito sin control de cartera es el camino más rápido a la quiebra. El módulo monitorea constantemente "
            "el comportamiento de pago de cada cliente. Si un comprador excede su límite de crédito o acumula facturas vencidas, "
            "el sistema bloquea automáticamente la emisión de nuevos pedidos en [1] Ventas hasta que regularice su situación.\n\n"
            "Al recibir transferencias o cheques, el operador asienta el cobro, cancela el saldo deudor e instruye a [12] Contabilidad "
            "para generar la póliza de ingreso sin intervención manual."
        ),
        "without_module_impact": (
            "Operar sin un módulo de CxC estructurado genera:\n"
            "1. Incremento descontrolado de la cartera vencida y dinero atrapado en la calle.\n"
            "2. Clientes morosos que continúan recibiendo pedidos a crédito sin pagar sus deudas anteriores.\n"
            "3. Disputas constantes con clientes por falta de estados de cuenta claros y conciliados.\n"
            "4. Falta de liquidez para que Tesorería afronte nóminas y pagos a proveedores críticos."
        ),
        "ecosystem_context": (
            "En el ciclo Order-to-Cash, CxC toma el relevo de Ventas al emitirse la factura, gestiona la custodia del activo "
            "exigible y entrega los fondos recaudados a Tesorería y Contabilidad para consolidar el ciclo de efectivo."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO OPERATIVO CREDIT-TO-CASH (C2C)                             |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  [1] FACTURA A CRÉDITO ➔ [8] REGISTRO EN CARTERA ➔ [8] GESTIÓN / AGING ➔ [8/10] COBRO   |\n"
            "|   - Plazo pactado           - Asignación de plazo    - Alerta por mora       - Depósito banco   |\n"
            "|   - Límite de crédito       - Monitoreo en vivo      - Bloqueo preventivo    - Póliza Ingreso   |\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla de CxC (/app/cxc) despliega métricas directivas: Cartera Total ($), Cartera Vencida ($), "
            "Días Promedio de Cobro (DSO) y Porcentaje de Efectividad de Cobranza. La vista principal incluye un selector de "
            "antigüedad de saldos (Todos, Al Corriente, 1-30 días, 31-60 días, >90 días) y buscador instantáneo por cliente o folio."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["KPI de Cartera", "Fórmula / Indicador", "Objetivo Operacional"],
            "data": [
                ["Días de Venta en la Calle (DSO)", "(Cuentas x Cobrar / Ventas Totales) * 365", "Mantener el DSO por debajo de 42 días promedio"],
                ["Índice de Morosidad", "(Cartera > 30 días / Cartera Total) * 100", "Meta directiva: menor al 5% del saldo global"],
                ["Efectividad de Cobro (CEI)", "(Cobranza Real / Cobranza Programada) * 100", "Medición del rendimiento del equipo de cobranzas"],
                ["Antigüedad Promedio Ponderada", "Σ (Monto Factura * Días Vencida) / Cartera Total", "Alerta temprana de envejecimiento de la deuda"]
            ]
        },
        "procedures": [
            {
                "title": "Auditoría de Saldos y Reporte de Antigüedad (Aging)",
                "callout": {
                    "title": "CLASIFICACIÓN DE RIESGO DE CARTERA",
                    "text": "El reporte de aging se actualiza en tiempo real con cada factura emitida y cada cobro aplicado en el sistema.",
                    "bg": "F0F9FF", "border": "0284C7"
                },
                "description": (
                    "El analista de crédito supervisa los vencimientos de la semana para iniciar la cobranza preventiva."
                ),
                "steps": [
                    "Ingresar a la consola de CxC (/app/cxc) y seleccionar la pestaña [Reporte de Antigüedad].",
                    "Filtrar por vendedor, zona geográfica o rango de días de vencimiento.",
                    "Hacer clic en el cliente para desplegar el detalle de facturas pendientes con fecha de emisión y vencimiento.",
                    "Exportar el estado de cuenta en formato PDF o Excel para envío formal al contacto de pagos del cliente."
                ]
            },
            {
                "title": "Aplicación de Cobros Bancarios (Total y Parcial)",
                "callout": {
                    "title": "APLICACIÓN CONTABLE Y FISCAL",
                    "text": "Al aplicar el cobro, el sistema traslada automáticamente el IVA Devengado a IVA Cobrado en [12] Contabilidad.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Al confirmarse el ingreso de fondos en el estado de cuenta bancario, se procede a saldar las facturas correspondientes."
                ),
                "steps": [
                    "Localizar la factura pendiente mediante el buscador de CxC.",
                    "Hacer clic en el botón [💵 Aplicar Cobro].",
                    "Seleccionar la Cuenta Bancaria de destino en [10] Tesorería.",
                    "Ingresar la fecha real del depósito y el número de referencia bancaria.",
                    "Digitar el monto cobrado. Si es menor al saldo, el sistema aplicará un abono parcial y mantendrá el remanente.",
                    "Hacer clic en [Confirmar Cobro]. Se emite el recibo oficial de caja y la Póliza de Ingreso en Contabilidad."
                ],
                "table": {
                    "widths": [1.8, 1.4, 3.3],
                    "headers": ["Campo de Registro", "Tipo", "Efecto en el Sistema"],
                    "data": [
                        ["Cuenta Bancaria", "Selector", "Acredita el saldo en la cuenta de bancos de Tesorería."],
                        ["Referencia Bancaria", "Texto", "Permite conciliación automática con el extracto bancario."],
                        ["Monto Cobrado", "Moneda", "Disminuye el saldo deudor del cliente en el módulo."],
                        ["Tipo de Aplicación", "Opción", "Total (cancela factura) o Parcial (genera saldo pendiente)."]
                    ]
                }
            },
            {
                "title": "Bloqueo Automático por Morosidad y Desbloqueo",
                "description": (
                    "Mecanismo de protección para impedir despachos a clientes con saldos vencidos:",
                    "• El sistema bloquea de forma autónoma al cliente cuando alcanza 31 días de mora o excede su límite de crédito.\n"
                    "• En Ventas [1], el botón de confirmación aparecerá deshabilitado con alerta roja.\n"
                    "• El desbloqueo solo puede autorizarlo la Dirección Financiera con firma digital documentada."
                ),
                "steps": [
                    "El analista identifica el cliente bloqueado en la vista de alertas.",
                    "Revisa el compromiso de pago firmado o garantía presentada por el cliente.",
                    "Si procede, el Gerente de Finanzas ingresa a la ficha y presiona [Liberar Temporalmente].",
                    "Se especifica un plazo máximo de gracia (ej: 48 horas) para regularizar pagos pendientes."
                ]
            }
        ],
        "governance_text": (
            "Existe estricta segregación entre el personal comercial que otorga crédito y el área de cobranza que concilia depósitos. "
            "Ningún cobrador puede recibir dinero en efectivo sin emitir de inmediato el comprobante numerado del ERP."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Cartera", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Gestor de Cobranza", "Consultar Saldos, Enviar Recordatorios", "No puede aplicar cobros directos sin comprobante bancario."],
                ["Analista de Caja / CxC", "Aplicar Cobros, Emitir Recibos", "Aplica pagos verificados contra cuenta de bancos."],
                ["Gerente de Finanzas", "Autorizar Límites de Crédito y Desbloqueos", "Único facultado para otorgar líneas de crédito corporativas."],
                ["Contador General", "Auditar Conciliación CxC vs Bancos", "Valida que el saldo de cartera cuadre con el balance general."]
            ]
        },
        "golden_rules": (
            "1. Cero tolerancia al retraso de aplicación: Todo depósito bancario debe aplicarse a la factura en menos de 24 horas hábiles.\n"
            "2. Límite de crédito inviolable: El sistema rechazará cotizaciones que superen el crédito disponible sin excepción técnica.\n"
            "3. Recibos fiscales oficiales: Toda cobranza debe acompañarse de su complemento de recepción de pago digital."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[1] Ventas", "Facturación a Crédito", "[8] CxC", "Registra nuevo saldo por cobrar y activa plazo de crédito."],
                ["[8] CxC", "Aplicar Cobro", "[10] Tesorería", "Acredita saldo en la cuenta bancaria seleccionada."],
                ["[8] CxC", "Aplicar Cobro", "[12] Contabilidad", "Póliza de Ingreso: Cargo a Bancos, Abono a Clientes e IVA Cobrado."],
                ["[8] CxC", "Cliente en Mora > 30 días", "[1] Ventas", "Bloquea generación de nuevos pedidos y entregas."]
            ]
        }
    },
    {
        "num": "9",
        "name": "Cuentas por Pagar & Pasivos",
        "folder_name": "Modulo 9 NyTEX Cuentas por Pagar y Pasivos",
        "phase_label": "Fase 1: Starter (Núcleo Operativo Básico)",
        "phase_dir": "Fase 1 Starter",
        "macro_area": "Área 4: Administración y Finanzas",
        "circuit": "Invoice-to-Pay (I2P) / Procure-to-Pay",
        "subtitle": "Programación Estratégica de Pagos a Proveedores, Control de Pasivos Corrientes, Retenciones Fiscales de Ley, Dispersión Bancaria y Pólizas de Egreso",
        "entities": "Facturas por Pagar, Programación de Pagos, Órdenes de Dispersión, Retenciones Fiscales y Proveedores",
        "routes": "/app/cxp, /app/circuito-fase1",
        "interconnections_summary": (
            "• [4] Compras & [3] Inventario (Bodega): Recepción automática de pasivos únicamente tras la validación física de Órdenes de Compra (OC-PO) en [3] Bodega (monto exacto por unidades físicamente recibidas; actualización incremental ante entregas complementarias).\n"
            "• Buzón DTE Compartido ([4] Compras ↔ [12] Contabilidad): Provisión automática Zero-Touch de facturas electrónicas (DTE-03, DTE-01, DTE-14, DTE-05) con bloqueo estricto anti-duplicidad por UUID/Número de Control y retención automática 3-Way Match ante faltantes en bodega.\n"
            "• [6] Business Partners: Herencia automática de condiciones comerciales (Crédito 15/30/45/60 días o Contado) y subcuenta auxiliar 2101-01-xx del proveedor.\n"
            "• [10] Tesorería: Calendario de pagos para proyección de flujo de caja, dispersión bancaria y pago de compras al contado.\n"
            "• [12] Contabilidad: Pólizas automáticas de provisión (Crédito) y Pólizas de Egreso (Contado o liquidación de pasivo) con acreditación de IVA Crédito Fiscal.\n"
            "• [26] Configuración: Parámetros de retención de IVA e Impuesto sobre la Renta según legislación fiscal."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [9] en la Gobernanza Financiera",
            "2. Ciclo del Pasivo: Provisión desde [3] Bodega / Buzón DTE, Crédito vs. Contado y 3-Way Match",
            "3. Estructura de Pantallas, Vistas por Vencimiento, Disputas y Calendario de Pagos",
            "4. Procedimiento Operativo N° 1: Provisión Automática desde OC Validada en Bodega [3], Buzón DTE y Registro Manual",
            "5. Procedimiento Operativo N° 2: Gestión de Facturas 'En Disputa / Faltante' (Retención 3-Way Match) y Pagos Parciales Seguros",
            "6. Procedimiento Operativo N° 3: Compras al Contado vs. Crédito y Aplicación de Retenciones Fiscales (IVA y Renta)",
            "7. Procedimiento Operativo N° 4: Programación Semanal, Dispersión Bancaria y Cierre de Pasivo",
            "8. Procedimiento Operativo N° 5: Control Anti-Duplicidad (UUID / Folio) y Certificados de Retención",
            "9. Matriz de Integración con [4] Compras, [3] Inventario, [10] Tesorería y [12] Contabilidad",
            "10. Controles Internos, Segregación de Pagos y Políticas Antifraude"
        ],
        "executive_summary": (
            "El Módulo [9] NyTEX Cuentas por Pagar & Pasivos administra metódicamente las obligaciones financieras de la "
            "empresa con sus proveedores y prestadores de servicios. Se integra nativamente con la validación física en "
            "[3] Inventario / Bodega para Órdenes de Compra (OC-PO) y con el Buzón Fiscal Automático DTE compartido entre "
            "[4] Compras y [12] Contabilidad, evitando que jamás se provisione o pague mercadería no recibida o facturada dos veces.\n\n"
            "Distingue claramente compras a Crédito (estado 'Al Corriente' con días de vencimiento) frente a OC de Contado "
            "(estado 'Por Vencer' con etiqueta 'Contado (Pago Inmediato)' y saldo íntegro pendiente hasta su dispersión bancaria "
            "real en [10] Tesorería), protege el flujo de caja reteniendo montos en disputa 3-Way Match y sincroniza en vivo con [12] Contabilidad."
        ),
        "purpose_detail": (
            "El módulo centraliza todas las deudas de la empresa en una sola bandeja de control con blindaje anti-duplicidad en "
            "servidor (validación cruzada de UUID / código de generación, número de control y folio contra CxP, Pólizas y Buzón DTE), "
            "eliminando facturas traspapeladas o dobles pagos a un mismo proveedor.\n\n"
            "Cuando una Orden de Compra (OC-PO) se despacha desde [4] Compras, NO genera cuenta por pagar sino hasta que [3] Bodega "
            "efectúa el conteo físico real (provisionando únicamente el monto recibido, y actualizando incrementalmente si llegan "
            "entregas complementarias). Por estricta segregación de funciones, Bodega [3] nunca marca pagada una OC (ni siquiera al "
            "Contado): todo desembolso bancario se ejecuta desde CxP [9] / Tesorería [10], cancelando exactamente la subcuenta "
            "auxiliar 2101-01-XX del proveedor. Cuando ingresa un DTE con faltante físico en bodega, CxP marca la factura como "
            "'En Disputa / Faltante', bloquea el pago del importe faltante con su IVA proporcional (🔒 Retenido) y limita cualquier "
            "pago parcial al 'Máximo liberable' (Saldo − Retenido) hasta que el proveedor reponga el producto o emita Nota de Crédito (DTE-05)."
        ),
        "without_module_impact": (
            "No contar con un módulo de Cuentas por Pagar integrado con Bodega y Buzón DTE produce:\n"
            "1. Pagos duplicados al contabilizar la misma factura desde Compras y Contabilidad o al facturar dos veces una misma OC.\n"
            "2. Pagos indebidos por mercadería faltante o no entregada físicamente en almacén.\n"
            "3. Pérdida de credibilidad comercial y corte de suministros por facturas vencidas no detectadas.\n"
            "4. Sanciones tributarias por no retener o enterar a tiempo los impuestos de ley (IVA/Renta).\n"
            "5. Imposibilidad de proyectar el flujo de caja semanal de Tesorería por falta de calendario de pasivos."
        ),
        "ecosystem_context": (
            "Como parte del macrocircuito Procure-to-Pay (P2P), CxP [9] recibe pasivos únicamente de fuentes auditadas: "
            "recepciones físicamente contadas en [3] Bodega (OC-PO) y facturas validadas en el Buzón DTE compartido ([4] Compras ↔ "
            "[12] Contabilidad), organiza la agenda financiera y coordina con [10] Tesorería la salida ordenada de fondos."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------------+\n"
            "|                  CIRCUITO OPERATIVO INVOICE-TO-PAY (I2P) CON BLINDAJE 3-WAY MATCH             |\n"
            "+-----------------------------------------------------------------------------------------------+\n"
            "| [4] OC / BUZÓN DTE ➔ [3] CONTEO BODEGA ➔ [9] PROVISIÓN & RETENCIÓN ➔ [9/10] DISPERSIÓN PAGO  |\n"
            "|  - Anti-duplicidad    - Recibido real      - Crédito: Al Corriente     - Máx. liberable       |\n"
            "|  - Plazo editable     - Check obligatorio  - Contado: Por Vencer (0d)  - Descuenta Banco [10] |\n"
            "|                       - Póliza Diario 2101 - Faltante: 🔒 En Disputa   - Egreso 2101-01-XX    |\n"
            "+-----------------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La consola de CxP (/app/cxp) presenta KPIs en tiempo real sincronizados automáticamente (vía BroadcastChannel) de "
            "Pasivos Totales ($), Pasivos Vencidos ($), Facturas En Disputa / Retenidas ($), Pagos Programados de la Semana y "
            "Días Promedio de Pago (DPO). Incluye filtros por estado (Todos, Al Corriente, Por Vencer, En Disputa / Faltante, "
            "Vencida, Pagada/Liquidada), buscador predictivo de proveedor, etiqueta 'Contado (Pago Inmediato)' para plazos de "
            "0 días, canal de origen ('Compras [4] → Bodega [3]') y badge rojo [🔒 Retenido: $X.XX] en disputas."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["KPI de Cuentas por Pagar", "Fórmula / Indicador", "Objetivo de Negocio"],
            "data": [
                ["Días de Pago a Proveedores (DPO)", "(Cuentas por Pagar / Costo de Ventas) * 365", "Optimización del plazo de financiamiento sin caer en mora"],
                ["Pasivos Vencidos", "Σ (Facturas con Fecha Vencimiento < Hoy)", "Meta 0% para mantener excelente historial crediticio comercial"],
                ["Saldo Retenido en Disputa (3-Way Match)", "Σ Monto Retenido (con IVA) en facturas 'En Disputa / Faltante'", "Protección de caja: $0 pagados por mercadería no entregada en bodega"],
                ["Índice de Bloqueo Anti-Duplicidad", "Intentos duplicados rechazados (HTTP 409) / Total recibidos", "100% de prevención contra dobles provisiones y dobles pagos"]
            ]
        },
        "procedures": [
            {
                "title": "Provisión Automática desde OC Validada en Bodega [3], Buzón DTE y Registro Manual",
                "callout": {
                    "title": "ORIGEN AUDITADO Y CONDICIONES CRÉDITO VS. CONTADO (SEGREGACIÓN FINANCIERA)",
                    "text": "Las Órdenes de Compra (OC-PO) provisionan CxP [9] únicamente cuando [3] Inventario / Bodega confirma el conteo físico real (y únicamente por las unidades recibidas). Si la OC es a Crédito, nace en estatus 'Al Corriente' con vencimiento según plazo; si la OC es al Contado, nace en estatus 'Por Vencer' ('Contado (Pago Inmediato)', 0 días) con el saldo íntegro pendiente y botón [💳 Programar Pago] para que Finanzas/Tesorería [10] disperse los fondos reales.",
                    "bg": "F0F9FF", "border": "0284C7"
                },
                "description": (
                    "Los pasivos ingresan a CxP [9] por tres vías controladas y con bloqueo anti-duplicidad:\n"
                    "1. Automática desde [3] Bodega (OC-PO): Al confirmar la recepción física de una Orden de Compra (total o parcial, Crédito o Contado), se crea el pasivo `CXP-YYYY-XXX` con saldo pendiente real por lo recibido; si el proveedor completa el backorder después, CxP se incrementa automáticamente sin crear facturas duplicadas.\n"
                    "2. Automática desde Buzón DTE Compartido ([4] Compras ↔ [12] Contabilidad): Al procesarse un DTE-03/01/14 desde correo IMAP o carga JSON/PDF, se crea automáticamente el registro con validación anti-duplicidad por UUID y número de control.\n"
                    "3. Registro Manual (Gastos Directos): Para facturas de servicios públicos, alquileres o gastos sin OC."
                ),
                "steps": [
                    "Para pasivos automáticos (OC-PO o Buzón DTE), verificar en /app/cxp el folio generado (`CXP-YYYY-XXX`), su canal de origen, su estatus (`Al Corriente`, `Por Vencer` con etiqueta `Contado (Pago Inmediato)` si fue OC de Contado, o `En Disputa / Faltante`) y su saldo pendiente real.",
                    "Para gastos directos sin OC, hacer clic en [+ REGISTRAR FACTURA DE PROVEEDOR].",
                    "Seleccionar el Proveedor desde el buscador predictivo de [6] Business Partners (letra a letra / número a número) y escribir el Folio Fiscal (Factura / CCF).",
                    "Capturar Subtotal, IVA y monto total de la factura, verificando retenciones fiscales de ley (IVA 1% / Renta 10% si aplica).",
                    "Hacer clic en [Guardar y Contabilizar Provisión]. El sistema valida anti-duplicidad y genera la póliza en [12] Contabilidad."
                ]
            },
            {
                "title": "Control de Retenciones 3-Way Match ('En Disputa / Faltante') y Pagos Parciales Seguros",
                "callout": {
                    "title": "CANDADO AUTOMÁTICO CONTRA SOBREPAGO EN SERVIDOR",
                    "text": "Si una factura del Buzón DTE presenta faltante físico en [3] Bodega, CxP [9] la marca automáticamente como 'En Disputa / Faltante' y retiene el valor del faltante + IVA proporcional. El modal de pago pre-llena el 'Máximo liberable' (Saldo − Retenido) y el servidor rechaza cualquier intento de pagar por encima de ese tope.",
                    "bg": "FFF1F2", "border": "E11D48"
                },
                "description": (
                    "Permite pagar oportunamente la mercadería que SÍ ingresó a bodega mientras el reclamo del faltante se resuelve:"
                ),
                "steps": [
                    "Filtrar la tabla de CxP por el estado [⚠️ En Disputa / Faltante].",
                    "Revisar en la fila el monto total, el saldo actual y el indicador rojo [🔒 Retenido: $X.XX] calculado por el motor 3-Way Match.",
                    "Si Tesorería autoriza abonar la parte recibida antes de recibir la DTE-05 o la reposición física, pulsar [💳 Programar Pago]: el monto se pre-llena con `Saldo − Retenido`.",
                    "Al resolverse el faltante en [3] Bodega —ya sea por [📥 Recibir Faltante Pendiente] (reposición física) o por [↩️ Cerrar con Nota de Crédito DTE-05] (rebaja automática del saldo)—, CxP libera automáticamente el candado cambiando el estado a 'Al Corriente' o 'Pagada'."
                ]
            },
            {
                "title": "Programación Semanal, Dispersión Bancaria y Liquidación de Pasivos",
                "callout": {
                    "title": "OPTIMIZACIÓN DE FLUJO DE CAJA Y SUBCUENTA AUXILIAR 2101-01-XX",
                    "text": "La programación agrupa tanto facturas de Contado ('Por Vencer', 0 días) como de Crédito ('Al Corriente') para que Tesorería [10] valide liquidez. Al liquidar, la Póliza de Egreso en [12] Contabilidad debita exactamente la misma subcuenta auxiliar del proveedor (2101-01-XX) usada en la provisión y acredita la cuenta bancaria real (1101-*).",
                    "bg": "FFFBEB", "border": "D97706"
                },
                "description": (
                    "Elaboración del lote de pagos, autorización y ejecución bancaria final:\n"
                    "• Se filtran facturas 'Por Vencer' (Contado Pago Inmediato), 'Al Corriente' o el monto liberable de facturas en disputa.\n"
                    "• Se valida disponibilidad en [10] Tesorería y se aplica la dispersión desde la cuenta bancaria seleccionada.\n"
                    "• Se emite automáticamente la Póliza de Egreso en [12] Contabilidad cerrando exactamente la subcuenta 2101-01-XX del proveedor."
                ),
                "steps": [
                    "Ubicar la factura pendiente (Crédito o Contado) usando los filtros de estado o el buscador predictivo de CxP.",
                    "Pulsar el botón rojo [💳 Programar Pago] en la fila correspondiente.",
                    "Verificar la Cuenta Bancaria pagadora de [10] Tesorería y el método de dispersión (Transferencia / Cheque).",
                    "Capturar el monto a pagar (respetando el tope liberable si hubiera retención) y la referencia bancaria.",
                    "Confirmar la dispersión. El saldo pasa a $0.00, cambia a 'Pagada', descuenta el saldo real del banco en [10] Tesorería y genera la Póliza de Egreso (DEBE 2101-01-XX / HABER 1101-*) en [12] Contabilidad."
                ]
            }
        ],
        "governance_text": (
            "Rigurosa segregación de funciones: Quien emite la Orden de Compra en [4] Compras no valida el conteo físico en "
            "[3] Bodega, Bodega [3] nunca liquida pagos ni descuenta bancos, y quien revisa facturas en CxP [9] coordina con "
            "[10] Tesorería la dispersión bancaria real. Toda salida de fondos exige respaldo documental auditado y validación anti-duplicidad activa."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Pasivos", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Auxiliar de CxP", "Revisar Facturas Provisionadas, Validar Retenciones y Disputas", "No puede autorizar pagos, levantar candados 3-Way Match sin cierre de bodega ni dispersar fondos."],
                ["Jefe de CxP", "Elaborar Lotes Semanales de Pago y Conciliar Subcuentas 2101-01-xx", "Propone calendario de pagos respetando retenciones y disponibilidad de caja."],
                ["Tesorero / Gerente Finanzas", "Autorizar y Ejecutar Dispersión Bancaria (Crédito y Contado)", "Único facultado para emitir transferencias efectivas; sujeto a candado de retención."],
                ["Auditor Interno", "Revisión de Retenciones, Disputas y Bloqueos Anti-Duplicidad", "Valida que no existan facturas duplicadas ni pagos sobre mercadería no recibida."]
            ]
        },
        "golden_rules": (
            "1. Cero pagos sin conteo físico o respaldo fiscal válido: Ninguna OC genera pasivo sin validación previa en [3] Bodega, y ninguna factura entra sin control anti-duplicidad.\n"
            "2. Ninguna OC se auto-liquida desde Bodega: Incluso las OC al Contado ingresan a CxP [9] como 'Por Vencer' con saldo íntegro pendiente hasta que Tesorería [10] ejecute la dispersión bancaria real.\n"
            "3. Respeto irrestricto al candado 3-Way Match: Jamás se liquidará el importe retenido de una factura 'En Disputa / Faltante' hasta que Bodega confirme reposición física o se aplique la DTE-05.\n"
            "4. Doble factor en transferencias: Ninguna dispersión bancaria mayor al umbral operativo se procesará sin aprobación mancomunada."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[3] Inventario (Bodega)", "Confirmación Física de OC-PO (Total o Parcial)", "[9] CxP", "Provisiona el pasivo pendiente por lo recibido ('Al Corriente' en Crédito o 'Por Vencer / Contado Pago Inmediato' en Contado; actualiza incrementalmente en entregas complementarias)."],
                ["[4] Compras ↔ [12] Contab.", "Ingreso DTE en Buzón Compartido", "[9] CxP", "Provisiona automáticamente la factura con validación anti-duplicidad (UUID/NumeroControl) y encola conteo en Bodega [3]."],
                ["[3] Inventario (Bodega)", "Faltante Físico (3-Way Match) / Cierre NC", "[9] CxP", "Activa estado 'En Disputa / Faltante' con retención 🔒 (con IVA); al resolverse con entrega o DTE-05 rebaja/libera el saldo automáticamente."],
                ["[9] CxP", "Programar Pago (Crédito o Contado)", "[10] Tesorería", "Descuenta el monto real de la cuenta bancaria de egresos vinculada (1101-*) respetando el máximo liberable."],
                ["[9] CxP", "Liquidar Pago", "[12] Contabilidad", "Póliza de Egreso: Cargo a la misma Subcuenta Auxiliar Proveedor (2101-01-XX) de la provisión y Abono a Bancos (1101-*)."]
            ]
        }
    },
    {
        "num": "12",
        "name": "Contabilidad Central & Pólizas",
        "folder_name": "Modulo 12 NyTEX Contabilidad Central y Polizas",
        "phase_label": "Fase 1: Starter (Núcleo Operativo Básico)",
        "phase_dir": "Fase 1 Starter",
        "macro_area": "Área 4: Administración y Finanzas",
        "circuit": "Record-to-Report (R2R)",
        "subtitle": "Motor Automático de Pólizas Contables, Balanza de Comprobación en Tiempo Real, Catálogo de Cuentas Agrupador, Libros de IVA Legales y Cumplimiento Tributario",
        "entities": "Pólizas Contables (Diario, Ingreso, Egreso), Catálogo de Cuentas, Balanza de Comprobación, Libros de IVA y Cierres Fiscales",
        "routes": "/app/contabilidad, /app/circuito-fase1",
        "interconnections_summary": (
            "• [10] Tesorería (Integración Bidireccional Real): Sincronización automática de cuentas bancarias bajo 1101-* (Corriente 1101-01-xx, Ahorros 1101-03-xx, Plazo Fijo 1101-04-xx y Caja 1101-05-xx), recepción de Pólizas de Diario por Traspasos entre Cuentas y actualización inversa en Tesorería cuando una Póliza Manual afecta cuentas bancarias vinculadas.\n"
            "• [4] Compras ↔ [12] Contabilidad (Buzón Fiscal Automático DTE Compartido): Ambos módulos comparten la misma bandeja en tiempo real (sincronización IMAP, carga múltiple de archivos .json/.pdf, reglas de clasificación IA y notificaciones flotantes), con trazabilidad de módulo de origen (📍 Compras [4] vs. 📍 Contabilidad [12]) y blindaje estricto anti-duplicidad en servidor (HTTP 409 por UUID, Número de Control, CxP, Pólizas y Cuarentena ante cruce con OC ya facturada).\n"
            "• [3] Inventario (Bodega): Contabilización automática de Órdenes de Compra (OC-PO) estrictamente al confirmarse el conteo físico en bodega (solo unidades realmente recibidas + póliza complementaria ante backorders), cuenta puente 1104-09 Reclamos a Proveedores para faltantes DTE (3-Way Match) y ajustes por merma.\n"
            "• [1] Ventas: Generación automática de pólizas de ingresos, IVA débito y costo de venta.\n"
            "• [8] CxC: Pólizas de ingreso por cobranza y traslado de IVA devengado a cobrado.\n"
            "• [9] CxP: Pólizas de provisión (Crédito) y Pólizas de Egreso (Contado o liquidación de pasivos) con subcuenta auxiliar 2101-01-xx del proveedor.\n"
            "• [18] BI y Reportes: Generación de Estados Financieros bajo Normas IFRS / NIIF."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [12] como Núcleo de la Verdad Contable",
            "2. El Motor de Pólizas Automáticas, Segregación OC → Bodega [3] e Integración con Tesorería [10]",
            "3. Estructura de Pantallas, Catálogo Maestro de Cuentas y Buzón DTE Compartido ([4] ↔ [12])",
            "4. Procedimiento Operativo N° 1: Alta de Cuentas Auxiliares Bancarias (1101-*) y Sincronización Bidireccional con Tesorería [10]",
            "5. Procedimiento Operativo N° 2: Auditoría de Pólizas Contables, Traspasos entre Cuentas y Pólizas Manuales",
            "6. Procedimiento Operativo N° 3: Consulta y Exportación de la Balanza de Comprobación Cuadrada",
            "7. Procedimiento Operativo N° 4: Declaración Mensual de IVA (F-07), Pago a Cuenta (F-14) y Candado Fiscal",
            "8. Procedimiento Operativo N° 5: Buzón Fiscal Automático DTE Compartido ([4] Compras ↔ [12] Contabilidad) y Control Anti-Duplicidad",
            "9. Matriz de Integración Integral con [4] Compras, [3] Inventario, [9] CxP y [10] Tesorería",
            "10. Gobernanza Contable, Inmutabilidad Criptográfica de Asientos y Auditoría Fiscal"
        ],
        "executive_summary": (
            "El Módulo [12] NyTEX Contabilidad Central & Pólizas es el cerebro normativo y fiscal de la empresa. "
            "A diferencia de los sistemas tradicionales donde los contadores deben digitar manualmente cada factura y recibo, "
            "NyTEX cuenta con un motor transaccional que contabiliza en tiempo real cada evento ocurrido en Ventas, Compras, "
            "Inventarios, CxC, CxP y Tesorería.\n\n"
            "Garantiza que la Balanza de Comprobación siempre esté cuadrada al centavo y que los libros legales y declaraciones "
            "fiscales se generen de manera digital con sello de inmutabilidad."
        ),
        "purpose_detail": (
            "El módulo transforma transacciones operativas en lenguaje contable estandarizado. Cada vez que se factura en Ventas [1], "
            "se compra en [4] o se cobra en [8], el sistema genera instantáneamente la póliza con partida doble perfecta (Cargos = Abonos).\n\n"
            "Asimismo, incluye la localización fiscal completa con cálculo automatizado de declaraciones de impuestos (IVA, Pago a Cuenta, "
            "Retenciones) y aplicación de candados fiscales mensuales que impiden modificaciones extemporáneas en periodos ya declarados."
        ),
        "without_module_impact": (
            "Operar sin el módulo de Contabilidad Central ocasiona:\n"
            "1. Ceguera financiera: La dirección desconoce las utilidades y márgenes reales hasta semanas después de cerrado el mes.\n"
            "2. Retrasos y multas tributarias graves por errores o desfases en las declaraciones de impuestos.\n"
            "3. Cargas laborales extenuantes para el equipo contable capturando pólizas manuales en hojas de cálculo externas.\n"
            "4. Vulnerabilidad en auditorías fiscales externas por falta de trazabilidad entre pólizas y documentos origen."
        ),
        "ecosystem_context": (
            "En el circuito Record-to-Report (R2R), la Contabilidad Central es el receptor universal. Consolida todos los flujos "
            "operativos del ERP en libros oficiales y entrega los balances para la toma de decisiones estratégicas de la Dirección."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO OPERATIVO RECORD-TO-REPORT (R2R)                           |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  OPERACIÓN ERP ➔ [12] MOTOR DE PÓLIZAS ➔ [12] BALANZA CUADRADA ➔ [12] LIBROS & CIERRE   |\n"
            "|   - Ventas, Compras, Stock    - Asiento Partida Doble    - Débitos = Créditos   - Libros IVA    |\n"
            "|   - Tesorería, Cobranzas      - Reglas de Cuentas        - Auditoría en Vivo    - Candado Fiscal|\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla central de Contabilidad (/app/contabilidad) está organizada en cinco componentes principales:\n"
            "### 3.1 Cabecera de Acciones Contables\n"
            "• Botones de gestión: [+ Nueva Cuenta Auxiliar], [+ Nueva Póliza Manual], Monitor Financiero Central y acceso directo a [Ir a Tesorería [10]].\n"
            "### 3.2 Tarjetas de Control de Cuadre y Cumplimiento\n"
            "• Indicadores en vivo: Total Débitos ($), Total Créditos ($), Diferencia de Cuadre ($0.00), Estado del Período Fiscal (Abierto/Cerrado) e Indicadores de Impuestos.\n"
            "### 3.3 Pestañas Operativas y Fiscales\n"
            "• Navegación contable: [Pólizas Contables / Libro Diario], [Balanza de Comprobación], [Estados Financieros NIIF], [Libros de IVA], [Declaraciones Fiscales F-07/F-14], [Retenciones F-910], [📥 Buzón DTE Automático (Correo IMAP)] y [Cuentas & Auxiliares].\n"
            "### 3.4 Buzón Fiscal Automático DTE Compartido ([4] Compras ↔ [12] Contabilidad) & Anti-Duplicidad\n"
            "• Recepción automática de DTE-03 (CCF), DTE-01 (Consumidor Final), DTE-14 (Sujeto Excluido), DTE-05 (Nota de Crédito) y DTE-06 (Nota de Débito) desde correo receptor IMAP corporativo (Gmail, Outlook, Yahoo o servidor personalizado configurable con [⚙️ Configurar Correo Receptor]), Webhook o carga directa múltiple de archivos .json y .pdf ([📤 Subir JSON / PDF DTE]).\n"
            "• Bandeja 100% compartida y sincronizada en tiempo real (BroadcastChannel) con [4] Compras: ambos módulos pueden sincronizar IMAP (con notificación flotante en esquina inferior derecha), cargar archivos y auditar documentos, mostrando la etiqueta de origen [📍 Compras [4]] o [📍 Contabilidad [12]].\n"
            "• Blindaje estricto anti-duplicidad en servidor (HTTP 409): valida simultáneamente UUID normalizado (codigoGeneracion), Número de Control, facturas existentes en CxP [9], pólizas en Contabilidad [12], doble aprobación de Cuarentena y cruce contra Órdenes de Compra (OC-PO) ya facturadas en Bodega [3] (enviando a Cuarentena para revisión).\n"
            "• Cuenta puente automática 1104-09 (Reclamos a Proveedores): ante faltantes físicos en [3] Bodega (3-Way Match), reclasifica el faltante neto sin alterar el DTE ni la declaración F-07.\n"
            "### 3.5 Catálogo Maestro Integrado con Tesorería [10]\n"
            "• Trazabilidad bancaria: cada cuenta bajo 1101-* despliega un badge interactivo [🏦 Corriente / Ahorros / Plazo Fijo / Caja • BCO-XXX] que certifica su sincronización en vivo con Tesorería."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Indicador Contable", "Valor / Estatus", "Importancia Normativa"],
            "data": [
                ["Diferencia de Cuadre", "$0.00 (Centavos exactos)", "Garantía matemática de partida doble en todas las pólizas del sistema"],
                ["Pólizas Automáticas vs Manuales", "> 95% Automáticas", "Medición de automatización contable y reducción de captura manual"],
                ["Estatus de Cierre Fiscal", "Candado Fiscal Aplicado", "Seguridad contra alteraciones en periodos tributarios declarados"],
                ["Conciliación Débito/Crédito IVA", "Cuadrado con Libros Legales", "Prevención de discrepancias ante la autoridad tributaria"]
            ]
        },
        "procedures": [
            {
                "title": "Integración Bidireccional Contabilidad [12] ↔ Tesorería [10]: Alta de Cuentas 1101-* y Pólizas Manuales",
                "callout": {
                    "title": "SINCRONIZACIÓN REAL DE DOBLE VÍA (CONTABILIDAD ↔ TESORERÍA)",
                    "text": "1) Cualquier cuenta auxiliar bajo 1101-* creada en Contabilidad se sincroniza automáticamente como Cuenta Bancaria en Tesorería [10] (Corriente, Ahorros, Plazo Fijo o Caja). 2) Las cuentas auxiliares 1101-* existentes se sincronizan automáticamente al iniciar el servidor. 3) Toda Póliza Manual que afecte una cuenta bancaria vinculada actualiza al instante el saldo y el Libro Mayor de Bancos en Tesorería.",
                    "bg": "EFF6FF", "border": "2563EB"
                },
                "description": (
                    "Garantiza que el Catálogo de Cuentas (rubro 1101 Efectivo y Equivalentes) y los saldos bancarios de Tesorería "
                    "permanezcan siempre conciliados al centavo sin capturas duplicadas:\n"
                    "• Estructura estándar bajo 1101: 1101-01-xx (Cuenta Corriente), 1101-03-xx (Cuenta de Ahorros), 1101-04-xx (Depósito a Plazo Fijo) y 1101-05-xx (Cajas y Fondos Autorizados, incluyendo BCO-CAJA-03 clasificada en categoría Caja en la pestaña de Bancos).\n"
                    "• Fondos Autorizados y Cajas desde Tesorería [10]: el botón [➕ Nuevo Fondo Autorizado] crea automáticamente la subcuenta auxiliar 1101-05-xx (con enlace visible 📖 1101-05-xx en cada tarjeta de caja), descuenta el banco de fondeo y genera la Póliza de Diario de constitución; el botón [✏️ Editar Fondo] genera la Póliza de Diario de ampliación/reintegro y registro en bitácora de auditoría; y [Reponer Fondo] muestra un modal con cálculo exacto del monto a reponer y selector de cuenta bancaria dispersora.\n"
                    "• Subcuentas Auxiliares Automáticas de Proveedores (2101-01-xx) y Clientes (1105-01-xx): cada Socio de Negocio cuenta con su propia subcuenta auxiliar en el Catálogo Contable [12]; al registrar un pago a proveedor o cobro de cliente en Tesorería [10] seleccionando el tercero, la póliza amarra automáticamente el DEBE (2101-01-xx) o HABER (1105-01-xx) con el nombre del proveedor/cliente y amortiza la factura CxP/CxC vinculada.\n"
                    "• Traspasos entre Cuentas ejecutados en Tesorería se reciben automáticamente como Pólizas de Diario cuadradas (Debe: cuenta destino / Haber: cuenta origen) sin afectar ingresos ni gastos."
                ),
                "steps": [
                    "En /app/contabilidad, hacer clic en el botón [+ Nueva Cuenta Auxiliar] (en la cabecera o en la pestaña Catálogo).",
                    "Seleccionar la cuenta padre en 'Cuenta de Mayor / Padre Asociada (Autocompleta el código)': al elegir 1101-01 (Corriente), 1101-03 (Ahorros), 1101-04 (Plazo Fijo) o 1101-05 (Caja), el sistema autocompleta automáticamente el siguiente código jerárquico disponible (ej. 1101-01-03, 1101-03-01, 1101-04-01 o 1101-05-04), establece el nivel en 'Cuenta Auxiliar' y despliega de inmediato el recuadro azul '🏦 Integración Automática con Tesorería [10]' con la casilla '☑ Sincronizar' marcada.",
                    "Ingresar el Nombre Oficial de la Cuenta (ej. Banco Agrícola - Cuenta de Ahorros). Si cambias el Tipo de Cuenta Bancaria dentro del recuadro azul (Corriente, Ahorros, Plazo Fijo o Caja), el código y la cuenta padre se actualizan automáticamente.",
                    "Capturar opcionalmente el Número de Cuenta, Saldo Inicial ($ USD) y (en Ahorros o Plazo Fijo) Tasa Anual (%) y Plazo en Días.",
                    "Hacer clic en [💾 Guardar Cuenta en Catálogo]. Quedará registrada con su badge [🏦 Banco • BCO-XXX], su póliza de apertura si lleva saldo inicial, y disponible de inmediato en Tesorería [10] para depósitos, retiros y traspasos.",
                    "Al registrar una [+ Nueva Póliza Manual] que cargue o abone cualquier cuenta bancaria vinculada (1101-*), el sistema actualiza automáticamente el saldo en Tesorería y registra el movimiento correspondiente en el Libro Mayor de Bancos."
                ]
            },
            {
                "title": "Auditoría y Filtrado de Pólizas Contables en Tiempo Real",
                "callout": {
                    "title": "TRAZABILIDAD TOTAL AL DOCUMENTO ORIGEN",
                    "text": "Cada póliza automática contiene un enlace directo al documento que la generó (Factura, Pago, Recepción, Ajuste).",
                    "bg": "F0F9FF", "border": "0284C7"
                },
                "description": (
                    "El contador audita los asientos generados por la operación diaria para comprobar cuentas y montos."
                ),
                "steps": [
                    "Ingresar a /app/contabilidad en la pestaña [Pólizas Contables].",
                    "Filtrar por rango de fechas, tipo de póliza (Diario, Ingreso, Egreso) o módulo origen.",
                    "Hacer clic en el folio de la póliza (ej: POL-2026-00412) para ver el detalle de cuentas cargadas y abonadas.",
                    "Verificar que la sumatoria de cargos sea exactamente igual a la sumatoria de abonos.",
                    "Hacer clic en [Ver Documento Origen] para auditar la factura o cobro vinculado."
                ]
            },
            {
                "title": "Generación y Consulta de la Balanza de Comprobación",
                "callout": {
                    "title": "BALANZA CUADRADA EN VIVO",
                    "text": "La balanza se calcula en tiempo real; no requiere esperar al fin de mes para conocer saldos de cuentas de balance y resultados.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Se emite la balanza con saldos iniciales, movimientos del mes (debe y haber) y saldos finales."
                ),
                "steps": [
                    "Seleccionar la pestaña [Balanza de Comprobación].",
                    "Elegir el ejercicio fiscal (año) y el periodo mensual a consultar.",
                    "Seleccionar el nivel de detalle de cuentas (Nivel Mayor, Nivel Subcuenta o Nivel Auxiliar).",
                    "Comprobar al pie de la tabla que las sumas de Debe y Haber coincidan exactamente con diferencia $0.00.",
                    "Presionar [Descargar Balanza PDF] o [Exportar Excel] para firma de contador y auditor externo."
                ]
            },
            {
                "title": "Declaraciones Fiscales y Aplicación del Candado Mensual",
                "description": (
                    "Cierre definitivo de los periodos fiscales declarados ante la autoridad tributaria:",
                    "• Generación automática de Libros de IVA (Ventas a Contribuyente, Consumidor Final y Compras).\n"
                    "• Cálculo de formularios oficiales (F-07 IVA, F-14 Renta y Pago a Cuenta).\n"
                    "• Aplicación del Candado Fiscal Criptográfico que sella el periodo para evitar manipulaciones."
                ),
                "steps": [
                    "Ir a la pestaña [Declaraciones Fiscales].",
                    "Revisar los importes consolidados de Débito Fiscal, Crédito Fiscal y Remanente.",
                    "Generar los archivos legales TXT / CSV para carga en la plataforma de la autoridad fiscal.",
                    "Una vez presentada la declaración, hacer clic en [🔒 APLICAR CANDADO FISCAL].",
                    "El periodo queda blindado; ninguna transacción previa a esa fecha podrá ser editada ni eliminada."
                ]
            },
            {
                "title": "Buzón Fiscal Automático DTE Compartido ([4] Compras ↔ [12] Contabilidad) y Control Anti-Duplicidad",
                "callout": {
                    "title": "BUZÓN COMPARTIDO EN TIEMPO REAL + BLINDAJE ANTI-DUPLICIDAD HTTP 409",
                    "text": "El Buzón DTE opera de forma idéntica y sincronizada desde [12] Contabilidad y desde [4] Compras (pestaña '📥 Buzón DTE Correo (Proveedores)'). Ambos comparten la misma configuración IMAP, reglas IA, carga múltiple de archivos .json/.pdf y notificaciones flotantes (toast), garantizando con bloqueo estricto en servidor que ningún DTE pueda duplicarse en contabilidad ni en CxP.",
                    "bg": "EEF2FF", "border": "4F46E5"
                },
                "description": (
                    "Automatiza la recepción, clasificación y contabilización de facturas electrónicas (DTE-03, DTE-01, DTE-14, DTE-05, DTE-06) enviadas por proveedores al correo electrónico corporativo o cargadas en lote desde cualquiera de los dos módulos:\n"
                    "• Trazabilidad de Origen: Cada documento muestra el badge [📍 Compras [4]] o [📍 Contabilidad [12]] indicando desde qué módulo ingresó.\n"
                    "• Bloqueo Estricto Anti-Duplicidad (HTTP 409): Antes de contabilizar, el servidor valida UUID normalizado (codigoGeneracion), Número de Control, facturas existentes en CxP [9], pólizas en Contabilidad [12] y doble aprobación de Cuarentena.\n"
                    "• Cruce Automático con Órdenes de Compra (OC-PO): Si un DTE entrante referencia una Orden de Compra ya recibida y facturada en [3] Bodega, se retiene en Cuarentena para revisión humana evitando doble registro en inventario, CxP y contabilidad."
                ),
                "steps": [
                    "Ingresar a /app/contabilidad en la pestaña [📥 Buzón DTE Automático] (o desde [4] Compras en [📥 Buzón DTE Correo (Proveedores)]).",
                    "Hacer clic en [⚙️ Configurar Correo Receptor] (o en la tarjeta [1. Correo Proveedor]) para abrir el modal de configuración IMAP (Gmail, Outlook, Yahoo o Personalizado), ingresar cuenta receptora, contraseña de aplicación y NIT, probar con [🔍 Probar Conexión IMAP] y guardar.",
                    "Presionar [🔄 Sincronizar Correo IMAP] para leer correos en vivo (el sistema despliega una notificación flotante en la esquina inferior derecha con el conteo de correos revisados, contabilizados, en cuarentena y duplicados), o usar [📤 Subir JSON / PDF DTE] para subir uno o varios archivos .json / .pdf simultáneamente.",
                    "Monitorear los documentos por estado (Contabilizada, Cuarentena, Anulado MH, Duplicada), verificar el módulo de origen ([📍 Compras [4]] / [📍 Contabilidad [12]]), revisar la póliza cuadrada en [12] y el pasivo en CxP [9].",
                    "Si el DTE es de mercadería inventariable, [3] Bodega confirma el conteo físico en [📦 RECEPCIONES BODEGA (OC & DTE)]; si faltan unidades, Contabilidad emite automáticamente la póliza de reclasificación a la cuenta puente 1104-09 sin alterar el F-07."
                ]
            }
        ],
        "governance_text": (
            "La contabilidad es inmutable. Los asientos contables no se pueden borrar ni editar una vez generados; cualquier "
            "corrección exige una póliza de reclasificación o contra-asiento formalmente justificada. Los candados fiscales son irreversibles "
            "y el motor anti-duplicidad del Buzón DTE compartido impide en servidor cualquier doble contabilización entre Compras [4] y Contabilidad [12]."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol Contable", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Auxiliar Contable", "Consultar Pólizas, Capturar Asientos Borrador, Monitorear Buzón DTE", "No puede aplicar candados ni modificar catálogo."],
                ["Contador General", "Crear Pólizas Manuales, Aprobar Cuarentena DTE, Generar Libros IVA", "Responsable técnico de la presentación de declaraciones y conciliación de 1104-09."],
                ["Auditor Fiscal", "Acceso Total a Balanzas, Trazabilidad de Origen DTE y Bitácora", "Permiso de sólo lectura con certificación de auditoría."],
                ["Director de Finanzas", "Autorizar Cierres Anuales y Políticas Contables", "Facultad exclusiva para reabrir periodos bajo protocolo formal."]
            ]
        },
        "golden_rules": (
            "1. Partida doble obligatoria: El sistema impedirá físicamente guardar cualquier póliza manual con diferencia mayor a $0.00.\n"
            "2. Inmutabilidad de periodos cerrados: Un periodo con candado fiscal jamás aceptará movimientos extemporáneos.\n"
            "3. Cero contabilización prematura en OC-PO: Ninguna Orden de Compra genera póliza contable hasta que [3] Inventario / Bodega valide físicamente las unidades recibidas.\n"
            "4. Conciliación mensual de 1104-09 y bancos: Las cuentas puente de bancos (1101-*) y reclamos a proveedores (1104-09) deben conciliarse periódicamente contra sus módulos auxiliares."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[12] Contabilidad", "Alta de Cuenta Auxiliar 1101-*", "[10] Tesorería", "Crea automáticamente la Cuenta Bancaria (Corriente, Ahorros, Plazo Fijo o Caja) lista para operar."],
                ["[12] Contabilidad", "Póliza Manual sobre Cuenta 1101-*", "[10] Tesorería", "Actualiza en vivo el saldo disponible de la cuenta bancaria y registra el movimiento en el Libro Mayor de Bancos."],
                ["[10] Tesorería", "Alta de Cuenta / ⇄ Traspaso entre Cuentas", "[12] Contabilidad", "Crea subcuenta 1101-xx-xx y emite Póliza de Diario cuadrada (Debe cuenta destino / Haber cuenta origen) sin afectar resultados."],
                ["[1] Ventas", "Facturación DTE", "[12] Contabilidad", "Póliza de Venta: Cargo Clientes, Abono Ventas e IVA Débito."],
                ["[3] Inventario (Bodega)", "Confirmación Física OC-PO (Total / Parcial)", "[12] Contabilidad", "Emite Póliza de Provisión (Crédito) o Póliza de Egreso (Contado) únicamente por unidades físicamente recibidas + póliza complementaria ante backorder."],
                ["[4] Compras ↔ [12] Contab.", "Ingreso DTE en Buzón Compartido", "[12] Contabilidad", "Contabiliza automáticamente DTE-03/01/14/05 con anti-duplicidad HTTP 409, trazabilidad de origen y reclasificación 1104-09 ante faltante en Bodega [3]."],
                ["[8] CxC / [9] CxP", "Cobro Cartera / Pago Proveedor", "[12] Contabilidad", "Póliza de Ingreso o Egreso afectando la subcuenta auxiliar (1105-01-xx / 2101-01-xx) y la subcuenta bancaria real (1101-*)."]
            ]
        }
    },
    {
        "num": "17",
        "name": "WMS (Gestión de Almacenes)",
        "folder_name": "Modulo 17 NyTEX WMS",
        "phase_label": "Fase 1: Starter (Núcleo Operativo Básico)",
        "phase_dir": "Fase 1 Starter",
        "macro_area": "Área 2: Cadena de Suministro",
        "circuit": "Order-to-Delivery (O2D) / Warehouse Execution",
        "subtitle": "Gestión Integral de Almacenes en Piso: Ubicaciones Físicas (Pasillo-Estante-Nivel), Picking con Código de Barras / Radiofrecuencia, Packing y Embalaje",
        "entities": "Ubicaciones (Bin Locations), Tareas de Picking, Hojas de Empaque (Packing Lists), Bahías de Carga y Lectores RF",
        "routes": "/app/wms, /app/circuito-fase1",
        "interconnections_summary": (
            "• [1] Ventas: Recepción de pedidos confirmados para preparación inmediata de surtido.\n"
            "• [3] Inventario: Actualización en tiempo real de ubicaciones y descuento de stock en piso.\n"
            "• [7] Logística: Liberación de pedidos embalados a patio de maniobras para ruta de entrega.\n"
            "• [4] Compras: Recepción guiada de mercancía y colocación eficiente en estanterías (Putaway)."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [17] WMS en la Operación de Bodega",
            "2. Arquitectura de Almacén: Mapeo de Zonas, Pasillos, Racks, Estantes y Niveles",
            "3. Estructura de Pantallas, Vistas de Operador y Consola de Supervisión WMS",
            "4. Procedimiento Operativo N° 1: Configuración de Ubicaciones Maestras (Bínes Físicos)",
            "5. Procedimiento Operativo N° 2: Ejecución de Picking Guiado con Lector Óptico de Código de Barras",
            "6. Procedimiento Operativo N° 3: Empaque, Pesaje y Generación de la Etiqueta de Embalaje",
            "7. Procedimiento Operativo N° 4: Protocolo de Putaway (Acomodo Óptimo de Mercancía Recibida)",
            "8. Procedimiento Operativo N° 5: Liberación y Transferencia de Carga a Despacho y Logística [7]",
            "9. Matriz de Integración con [1] Ventas, [3] Inventario, [4] Compras y [7] Logística",
            "10. Seguridad Operativa en Almacén, Ergonomía y Políticas Cero Errores de Surtido"
        ],
        "executive_summary": (
            "El Módulo [17] NyTEX WMS (Warehouse Management System) es el sistema de control operativo en tiempo real para las bodegas "
            "y centros de distribución. Mientras que [3] Inventario lleva el saldo contable y valorizado, el WMS controla la ubicación "
            "física exacta de cada pieza (en qué pasillo, rack y nivel se encuentra).\n\n"
            "Optimiza las rutas de los almacenistas en bodega, automatiza el surtido mediante lectores ópticos de código de barras "
            "y elimina el error humano en los pedidos entregados a los clientes."
        ),
        "purpose_detail": (
            "En un almacén moderno sin WMS, los operarios pierden hasta el 60% de su tiempo buscando productos en estanterías "
            "desordenadas o surtiendo códigos equivocados. El Módulo [17] organiza las órdenes de picking por cercanía de ubicación, "
            "guiando al almacenista por la ruta más corta.\n\n"
            "Cada lectura con pistola de radiofrecuencia valida que el SKU escaneado sea exactamente el solicitado por el cliente. "
            "Al completar el empaque, el paquete queda etiquetado y listo para ser subido a la unidad de transporte en [7] Logística."
        ),
        "without_module_impact": (
            "Carecer de un módulo WMS especializado provoca:\n"
            "1. Envíos equivocados de productos a clientes, generando devoluciones costosas y desprestigio comercial.\n"
            "2. Cuellos de botella graves en el área de empaque durante picos de venta.\n"
            "3. Desconocimiento de la ubicación física de los artículos en bodegas de mediano o gran tamaño.\n"
            "4. Daños y mermas por almacenamiento incorrecto de productos pesados o frágiles."
        ),
        "ecosystem_context": (
            "Dentro del circuito Order-to-Delivery (O2D), el WMS recibe la orden confirmada de Ventas, ejecuta la preparación "
            "física de la mercancía con cero errores y entrega el pedido consolidado a Logística para su distribución."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO OPERATIVO DE ALMACÉN WMS (O2D)                             |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  [1] PEDIDO CONFIRMADO ➔ [17] PICKING GUIADO ➔ [17] PACKING & ETIQUETA ➔ [7] DESPACHO    |\n"
            "|   - Orden de surtido       - Lectura código barras  - Verificación de peso  - Rampa de patio    |\n"
            "|   - Ubicación en rack      - Validación de SKU      - Packing list digital  - Guía de transporte|"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La consola de WMS (/app/wms) ofrece dos interfaces: la vista de escritorio para supervisor y la interfaz táctil "
            "simplificada para terminales portátiles / PDAs de los operarios de piso. Despliega Órdenes Pendientes de Surtir, "
            "Líneas Picadas por Hora, Tiempo Promedio de Preparación y Bahías Activas."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica WMS", "Fórmula / Indicador", "Objetivo Operacional"],
            "data": [
                ["Precisión de Picking (Order Accuracy)", "(Pedidos sin Error / Pedidos Totales) * 100", "Meta clase mundial: 99.8% de precisión en surtido"],
                ["Líneas por Hora (LPH)", "Líneas de SKU picadas / Horas hombre trabajadas", "Medición de productividad de los operarios de bodega"],
                ["Tiempo de Ciclo de Pedido (Dock-to-Stock)", "Minutos desde confirmación de venta hasta empaque final", "Reducción de tiempos de entrega al cliente"],
                ["Utilización de Capacidad Cúbica", "(Volumen Ocupado / Volumen Total Almacén) * 100", "Aprovechamiento del espacio vertical en estanterías"]
            ]
        },
        "procedures": [
            {
                "title": "Configuración de Ubicaciones Maestras (Bínes Físicos)",
                "callout": {
                    "title": "NOMENCLATURA ESTÁNDAR DE BODEGA",
                    "text": "Cada ubicación física se codifica con la fórmula P-RR-EE-NN (Pasillo - Rack - Estante - Nivel). Cada bí́n cuenta con código de barras.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Se parametriza el mapa tridimensional del almacén para dirigir con precisión a los operarios."
                ),
                "steps": [
                    "Ingresar a /app/wms en la sección [Mapa y Ubicaciones de Almacén].",
                    "Crear las zonas operativas: Almacenamiento General, Picking Rápido, Zona Fría, Bahía de Recepción y Despacho.",
                    "Generar las coordenadas de ubicaciones: Pasillo, Rack, Estante y Nivel.",
                    "Asignar la capacidad máxima de peso y volumen por bí́n.",
                    "Imprimir las etiquetas con código de barras para fijarlas físicamente en las vigas de los racks."
                ]
            },
            {
                "title": "Ejecución de Picking Guiado con Lector Óptico",
                "callout": {
                    "title": "VALIDACIÓN OBLIGATORIA POR ESCANEO",
                    "text": "El sistema no permite confirmar una partida si el código de barras escaneado no coincide con el SKU del pedido.",
                    "bg": "EFF6FF", "border": "3B82F6"
                },
                "description": (
                    "El almacenista toma una terminal móvil y prepara los productos de una orden de venta."
                ),
                "steps": [
                    "En la terminal móvil, el operario selecciona la siguiente orden asignada en estado 'Pendiente'.",
                    "El sistema muestra la primera ubicación a visitar (ej: P02-R04-E01-N02).",
                    "El operario se desplaza a la posición y escanea el código de barras de la ubicación para confirmar su presencia.",
                    "Toma el producto y escanea el código de barras del SKU.",
                    "Ingresa la cantidad física tomada y presiona [Confirmar Partida].",
                    "El sistema lo dirige automáticamente a la siguiente ubicación por la ruta más corta hasta completar el pedido."
                ]
            },
            {
                "title": "Empaque (Packing), Etiquetado y Liberación a Despacho",
                "description": (
                    "Fase final de control de calidad antes de que el pedido abandone el almacén:",
                    "• El operario traslada los productos a la mesa de empaque.\n"
                    "• Se verifica el peso total contra la báscula digital conectada.\n"
                    "• Se imprime la etiqueta de embalaje con código de rastreo unificado y se coloca en la rampa de despacho."
                ),
                "steps": [
                    "Colocar los productos en la mesa de empaque y escanear el folio de la orden.",
                    "El sistema efectúa el doble chequeo de artículos.",
                    "Colocar el paquete en la báscula; el peso se captura automáticamente en el ERP.",
                    "Presionar [Generar Etiqueta de Despacho]. Se imprime la etiqueta con el folio TRK-XXXX.",
                    "Mover el paquete a la bahía de salida. El pedido pasa a estado 'Listo para Carga' hacia [7] Logística."
                ]
            }
        ],
        "governance_text": (
            "Está prohibido despachar cualquier bulto sin su etiqueta de empaque oficial escaneada. Los inventarios de bínes "
            "son auditados aleatoriamente por supervisores para detectar inconsistencias antes de que afecten a los clientes."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Bodega", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Operario de Picking", "Ejecutar Tareas de Recolección en Terminal", "No puede alterar cantidades solicitadas ni reasignar pedidos."],
                ["Operario de Packing", "Empacar, Pesar y Generar Etiquetas", "Responsable de la calidad del embalaje y protección de mercancía."],
                ["Supervisor de WMS", "Asignar Rutas de Picking, Resolver Discrepancias", "Autoriza excepciones en piso cuando falta un producto en bí́n."],
                ["Jefe de Operaciones", "Reorganizar Zonas de Almacén y Bínes", "Control de la configuración física y capacidades de la planta."]
            ]
        },
        "golden_rules": (
            "1. Escaneo obligatorio en cada paso: Prohibido digitar códigos manualmente en las terminales de radiofrecuencia.\n"
            "2. Rutas optimizadas inalterables: Los operarios deben respetar el orden de recorrido calculado por el algoritmo de WMS.\n"
            "3. Rampa limpia: Ningún paquete puede permanecer más de 2 horas en rampa de despacho sin asignación de vehículo."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[1] Ventas", "Confirmar Pedido", "[17] WMS", "Genera orden de preparación física y reserva unidades en bí́n."],
                ["[17] WMS", "Finalizar Picking", "[3] Inventario", "Actualiza stock de 'Comprometido' a 'En Tránsito a Empaque'."],
                ["[17] WMS", "Finalizar Packing", "[7] Logística", "Transfiere bulto a rampa de salida y genera guía de despacho."],
                ["[4] Compras", "Recepción en Bahía", "[17] WMS", "Habilita tarea guiada de acomodo (Putaway) en estanterías."]
            ]
        }
    }
]
