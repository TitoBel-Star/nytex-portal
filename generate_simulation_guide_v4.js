const fs = require('fs');
const path = require('path');

const docDir = path.join(__dirname, 'Documentos');
if (!fs.existsSync(docDir)) {
  fs.mkdirSync(docDir, { recursive: true });
}

console.log('📝 Generando GUÍA DE SIMULACIÓN OPERATIVA TAREA POR TAREA — ERP NyTEX Versión 4.0...');

// ==========================================
// 1. GENERACIÓN DEL ARCHIVO MARKDOWN (.md)
// ==========================================

const mdContent = `# 📘 GUÍA DE SIMULACIÓN OPERATIVA TAREA POR TAREA — ERP NyTEX

**Versión:** 4.0 Integral Actualizada (Diciembre 2026) • **Plataforma:** NyTEX ERP & Portal Web Multi-Rol  
**Entorno Local:** \`http://localhost:5173\` • \`http://localhost:3001\`  
**Entorno Nube (Producción):** \`https://nytex-erp-portal.onrender.com/portal\`  
**Espacio Unificado (Workspace):** \`https://nytex-erp-portal.onrender.com/app/workspace\`  
**Landing Comercial & Contratación:** \`https://consultores-nyt.onrender.com/\`

---

## 🎯 Objetivo de la Guía
Esta guía describe **módulo por módulo** y **tarea por tarea** el procedimiento exacto de captura, digitación y operación en las pantallas de la aplicación NyTEX ERP. Contiene:
1. **Pantalla y Ruta de Acceso.**
2. **Botón o Disparador de la Tarea.**
3. **Formulario y Campos a Digitar** (con datos de ejemplo realistas de simulación empresarial e industrial).
4. **Acción de Confirmación / Guardado.**
5. **Resultado Visible en Pantalla** (cambios de estado, badges, alertas).
6. **Efecto de Integración Automatizada** (impacto cruzado e inmediato en contabilidad, inventarios, tesorería, etc.).

---

## 🧭 SECCIÓN 0: MARCO DE OPERACIÓN, SIMULADOR DE ROLES Y SELECTOR DE FASES

El ERP NyTEX incorpora una arquitectura adaptativa que permite operar el sistema desde múltiples perspectivas directivas y según la etapa de madurez digital de la empresa.

### 0.1 Simulador de Roles en Tiempo Real (Parte Inferior del Workspace y Barra Superior del Portal)
Para sesiones iniciadas como **Administrador** o **Partner / Consultor**, la plataforma dispone del **Simulador de Roles**, ubicado según la vista activa:
- **En el Workspace Integrado (\`/app/workspace\`):** se encuentra en la **parte inferior del menú lateral izquierdo (panel de navegación)**, justo encima del indicador de licencia y los controles de pantalla (\`Full App\`, \`Ocultar\`, \`Portal\` y \`Salir\`).
- **En el Portal Principal (\`/portal\`):** se encuentra en la **barra superior** bajo la etiqueta **\`Simulador de Roles (Consultor)\`**.

Desde cualquiera de estas dos ubicaciones se puede alternar instantáneamente entre los **3 perfiles clave** sin cerrar sesión:
- **Rol Administrador (\`👑 Admin\`):** Acceso completo e irrestricto a los 28 módulos de las 4 fases del ecosistema, configuración global de localización fiscal multi-país, auditoría inmutable de accesos y administración de catálogos maestros.
- **Rol Partner / Consultor (\`🤝 Partner\`):** Vista de diagnóstico de arquitectura empresarial, matriz de madurez digital, trazabilidad integral de los circuitos operativos y herramientas de consultoría para acelerar la adopción.
- **Rol Cliente Final (\`🏢 Cliente\`):** Interfaz ejecutiva y simplificada enfocada en la operación del día a día según la fase contratada, mostrando el estado **\`● Cliente Activo\`** y restringiendo el acceso a fases superiores.

> **Retorno desde la vista de Cliente:** Cuando un **Administrador** o **Partner** pulsa **\`🏢 Cliente\`**, los 3 botones del **Simulador de Rol** (\`👑 Admin\`, \`🤝 Partner\`, \`🏢 Cliente\`) y el botón rápido **\`↩ Admin\` / \`↩ Partner\`** permanecen visibles para regresar en un clic a su perfil original. En cambio, si se inició sesión directamente como **Cliente Final** (usuario real sin privilegios de consultor), el simulador permanece oculto por seguridad y la tarjeta **\`● Cliente Activo\`** queda fija; en ese caso, para cambiar de rol se debe pulsar **\`🔒 Salir\`** en la parte inferior izquierda e ingresar nuevamente en el Control de Acceso como Administrador o Partner.

### 0.2 Selector Dinámico de Fases de Implementación
El Workspace unificado permite filtrar y visualizar los módulos correspondientes a cada fase de transformación en el menú lateral izquierdo (**FASE ACTIVA**):
- **Fase 1: NyTEX Starter (6 Módulos):** [1] Ventas, [3] Inventario, [4] Compras, [8] CxC, [9] CxP, [12] Contabilidad.
- **Fase 2: NyTEX Express (+11 = 17 Módulos):** Starter + [2] CRM, [4.1] ROP Inteligente, [5] Producción, [6] Business Partners, [7] Logística y Distribución, [10] Finanzas & Tesorería (Tesorería & Cajas), [11] Activos Fijos, [13] RRHH, [14] Nómina, [17] WMS, [27] Administración & Servicios Generales.
- **Fase 3: NyTEX Advanced (+5 = 22 Módulos):** Express + [15] NyTEX Process Suite (BPMN), [16] NyTEX Process Mining, [19] NyTEX Dashboards Ejecutivos, [20] BI Cubo OLAP HyperCube, [25] Planeación S&OP / MRP II.
- **Fase 4: NyTEX Enterprise (+6 = 28 Módulos):** Advanced + [18] NyTEX BI y Reportes Financieros (IFRS / NIIF), [21] NyTEX Big Data e IoT Industrial, [22] Minería de Datos y Machine Learning (K-Means), [23] Asistente Cognitivo IA Copilot, [24] Modelos Predictivos y Riesgo Crediticio (Logit/ARIMA), [26] Configuración del Sistema & Auditoría Inmutable.

### 0.3 Flujo de Contratación y Activación Instantánea en la Nube
1. El cliente ingresa a la Landing Page oficial: \`https://consultores-nyt.onrender.com/\`.
2. En la sección de precios y paquetes, hace clic en **\`CONTRATAR EN PORTAL\`** de la fase seleccionada (ej. Fase 1 Starter).
3. Se abre la pasarela de simulación de pago en el Portal de NyTEX:
   - Digitar tarjeta de prueba (\`4242 4242 4242 4242\`, exp: \`12/28\`, CVC: \`123\`).
   - Hacer clic en **\`Simular Pago y Activar Fase\`**.
4. **Resultado:** Se confirma el pago y el sistema desbloquea y redirige automáticamente al usuario a su **Workspace Integrado** (\`/app/workspace?phase=1\`), con sus módulos listos para operar sin bucles de inicio de sesión.

### 0.4 Centro de Inducción Multimedia
En el panel del Workspace y en el Portal se integran accesos a:
- **Recorrido General en 3 Minutos:** Video introductorio de navegación por el ecosistema.
- **Capacitación Operativa de Fase 1 Starter:** Video intensivo de operación del núcleo transaccional de los 6 módulos base (Ventas, Inventario, Compras, CxC, CxP y Contabilidad).

---

## 🏢 BLOQUE 1: NÚCLEO COMERCIAL Y OPERACIONES BASE

---

### [1] MÓDULO DE VENTAS & FACTURACIÓN (Order-to-Cash)
- **Ruta de Acceso:** \`/app/ventas\` o Pestaña **[1] Ventas** en el Workspace.
- **Propósito:** Captura de cotizaciones y órdenes de venta por sucursal con control estricto de existencias en vivo, buscador predictivo de clientes (**Business Partners**), 4 modalidades de despacho (*Logística a Domicilio*, *Mostrador / Caja*, *Despacho Mixto* y *Entregar en Rampa de Bodega*), cálculo de vuelto en caja, impresión de ticket térmico con **Vale de Retiro en Rampa**, facturación electrónica (DTE) con plazo/vencimiento dinámico en **[8] CxC**, póliza automática en **[12] Contabilidad** y retorno automático hacia **[2] CRM**.
- **Estructura de la Pantalla y Barra de Acciones:**
  - **4 KPIs en vivo:** *Total Facturado*, *Órdenes Totales*, *En Flujo (WMS / Logística)* y *Cotizaciones Abiertas*.
  - **Botones superiores:** **\`Actualizar\`**, **\`Limpiar Ventas y Facturas\`**, interruptor global **\`🔒 Venta en Negativo: OFF / ⚠️ Venta en Negativo: ON\`**, indicador rojo en vivo **\`🔴 N SKU(s) en Negativo (-X)\`** (aparece automáticamente cuando hay SKUs vendidos sin existencias pendientes de ajuste), **\`⚡ Monitor Trazabilidad O2C\`** y **\`+ NUEVA ORDEN / COTIZACIÓN\`**.
  - **Filtros y buscador:** Pestañas rápidas (\`Todas\`, \`Cotizaciones\`, \`En Proceso\`, \`Entregadas\`, \`Canceladas\`) + buscador instantáneo (\`🔍 Buscar folio, cliente, SKU...\`) que filtra por folio, cliente, código BP, factura, plazo/medio de pago, SKU, sucursal u origen CRM (\`CRM: ...\`). Sincronización automática cada 6 segundos, al volver al foco de la ventana y vía \`BroadcastChannel('nytex_sales_sync')\` (sin sobrescribir el formulario mientras el modal está abierto).

| Modalidad de Despacho | Punto de Entrega Física | Descuento en Kardex [3] | Flujo Operativo (WMS [17] / Logística [7]) | Estado Inicial |
| :--- | :--- | :--- | :--- | :--- |
| **🚚 Envío por Logística (Domicilio)** | Dirección de Business Partner (o digitada manualmente) | Al confirmar (**\`⚡ Confirmar ➔ WMS\`**) o al facturar | WMS Picking/Empaque ➔ **\`🚀 Liberar a Logística (Domicilio)\`** ➔ Guía \`TRK-NYT-XXXX\` en **[7] Logística** | \`Cotización\` |
| **🏪 Entrega Inmediata en Caja / Mostrador** | **🔒 Fijo (solo lectura):** \`Mostrador / Caja (Sucursal)\` | Inmediato al registrar (en la sucursal elegida) | Entrega en el acto en piso/caja (nunca genera guía de domicilio; si pasa a WMS cierra en \`Entregado en Mostrador\`) | \`Entregado\` |
| **📦 Despacho Mixto (Caja + Rampa Bodega)** | \`Entrega de Menudeo en Caja y Bultos en Rampa Bodega (Sucursal)\` | Inmediato al registrar (en la sucursal elegida) | Selector por fila **\`[🏪 Caja]\`** / **\`[📦 Bodega]\`**; bultos van a **[17] WMS** (Rampa Bodega, sin envío a domicilio) + *Vale de Retiro* | \`En Preparación WMS\` |
| **🏭 Entregar en Rampa de Bodega (Retiro Total)** | \`Entrega en Rampa de Bodega (Sucursal)\` | Inmediato al registrar (en la sucursal elegida) | **100% de las partidas** se asignan a \`Bodega\` y van a **[17] WMS** (Rampa Bodega, sin envío a domicilio) + *Vale de Retiro en Rampa* | \`En Preparación WMS\` |

#### Tarea 1.1: Captura de Nueva Cotización / Orden de Venta con Buscador Predictivo de Cliente y Control de Stock por Sucursal
1. **Acción inicial:** Hacer clic en el botón superior derecho **\`+ NUEVA ORDEN / COTIZACIÓN\`**. El formulario se reinicia limpio automáticamente cada vez que se abre, cierra o crea una orden (sin arrastrar partidas anteriores).
2. **Sucursal de Venta / Existencias en Vivo (\`🏢\`):**
   - Seleccionar la sucursal operativa (\`Sucursal Central (San Salvador)\`, \`Sucursal Norte (Santa Ana)\`, \`Sucursal Oriente (San Miguel)\` o \`Sucursal Occidente (Sonsonate)\`).
   - Revisar la tarjeta **Existencias Actuales Sucursal** (\`X/Y SKUs con stock\` y total de unidades disponibles).
3. **Buscador Predictivo de Cliente (Business Partner) en Tiempo Real:**
   - Hacer clic en el campo **\`Cliente (Business Partner)\`** para abrir el buscador dedicado (\`Escriba una o varias letras para buscar cliente...\`).
   - Digitar letras del nombre, código (\`BP-001\`) o NIT: las coincidencias se resaltan en amarillo al instante; se puede alternar entre **\`Todos\`** y **\`Solo Clientes\`** y navegar con el teclado (\`↑\`, \`↓\`, \`Enter\`, \`Esc\`).
   - Al elegir al cliente (ej. \`BP-001 | Confecciones Modernas S.A.\`), el desplegable se cierra limpiamente sin reabrirse automáticamente. En modalidad *Logística* carga la dirección registrada en **[6] Business Partners** (si el socio no tiene dirección registrada, permite digitarla manualmente).
4. **Condiciones de Pago y Medio de Pago en Caja:**
   - Seleccionar **Condiciones de Pago:** \`Contado / Anticipado\`, \`Crédito 15 días\` o \`Crédito 30 días\`.
   - Si se elige **\`Contado / Anticipado\`**, se habilita el bloque verde **\`💳 Medio de Pago en Caja\`** (\`💵 Efectivo (Cash USD)\`, \`💳 Tarjeta Débito / Crédito (POS)\`, \`🏦 Transferencia Bancaria Directa\` o \`📝 Cheque Certificado\`). En **\`Efectivo\`**, al digitar **\`Efectivo Recibido ($ USD)\`** el sistema calcula automáticamente el badge **\`Vuelto: $X.XX\`**.
5. **Buscador de Catálogo y Validación Anti-Sobreventa por Sucursal:**
   - Usar las pestañas rápidas (**\`Todos\`**, **\`Terminados (PT)\`**, **\`Insumos (MP)\`**) o escribir el SKU/descripción (ej. \`PT-TEL-101 | Lote Producto Terminado Estándar Alfa\` o \`PT-POP-102 | Lote Producto Terminado Modelo Estándar\`).
   - Cada producto muestra su existencia real en la sucursal seleccionada (\`Sucursal: X uds\` y total de red). Si un SKU está agotado o alcanzó el límite, el botón cambia a **\`Sin stock\`** o **\`Tope stock\`** e informa en qué **otras sucursales** sí existe inventario.
   - Pulsar **\`+ Agregar\`** (o **\`+ Agregar Fila Manual\`** con autocompletado por SKU/descripción). En cada partida se muestra la barra **\`✓ Existencia en [Sucursal]\`** y **\`Quedarán tras venta\`**.
   - Si la cantidad solicitada supera la existencia de la sucursal, la fila se resalta en rojo con botón rápido **\`Ajustar a máx. (X)\`**, se muestra la alerta consolidada y se bloquea el botón de guardado (**\`🚫 Inventario Insuficiente en Sucursal\`**), validado también en el servidor (HTTP 400 \`INSUFFICIENT_STOCK\`). Los servicios (\`SRV-*\`) no requieren inventario físico.
6. **Resumen Financiero y Confirmación:**
   - Verificar **Subtotal**, **IVA (13%)** y **Total ($ USD)** calculados automáticamente.
   - Hacer clic en el botón de confirmación correspondiente a la modalidad: **\`Registrar Cotización\`** (Logística), **\`🏪 Registrar Venta Entregada en Caja\`** (Mostrador), **\`📦 Registrar Despacho Mixto (Caja + Bodega)\`** (Mixto) o **\`🏭 Registrar Entrega en Rampa de Bodega\`** (Rampa de Bodega).
7. **Resultado en pantalla y Efecto de Integración:**
   - Se crea la orden \`SO-2026-XXX\` con badges de sucursal (\`🏢\`) y modalidad de despacho; el formulario se limpia automáticamente y notifica en vivo por \`BroadcastChannel\` a WMS, Logística y demás pestañas abiertas.

#### Tarea 1.2: Operar Despacho en Sucursal (Mostrador, Mixto y Entregar en Rampa de Bodega) e Imprimir Ticket / Vale de Retiro
1. **Modalidad \`🏪 Entrega Inmediata en Caja / Mostrador\`:** El campo **Punto de Entrega Física** permanece fijo en modo solo lectura (**\`🔒 Fijo Mostrador / Caja\`**), preconfigura \`Contado / Anticipado\` y \`Efectivo\`, descuenta el inventario de la sucursal inmediatamente en **[3] Inventario** y guarda la orden con estatus **\`Entregado\`** (sin pasar por Logística).
2. **Modalidad \`📦 Despacho Mixto (Menudeo en Caja + Bultos en Rampa Bodega)\`:** En la tabla de partidas aparece en cada fila el botón interactivo **\`[🏪 Caja]\`** / **\`[📦 Bodega]\`** (\`cambiar\`) para definir qué artículos entrega el cajero en el acto y cuáles retira el cliente en rampa. Al registrar, el stock se rebaja en Kardex [3], la orden nace en **\`En Preparación WMS\`** y envía únicamente los bultos de bodega a **[17] WMS** (flujo Rampa Bodega, sin envío a domicilio).
3. **Modalidad \`🏭 Entregar en Rampa de Bodega (Retiro Total en Bodega)\`:** Asigna automáticamente el **100% de las partidas** a \`Bodega\`, rebaja el stock de la sucursal en Kardex [3], coloca la orden en **\`En Preparación WMS\`** y crea la tarea \`WMS-PK-XXX\` en **[17] WMS** bajo modalidad **\`🏭 Entregar en Rampa de Bodega (Retiro Total)\`** (nunca genera guía de flete a domicilio).
4. **Imprimir Ticket Térmico y Talón de Retiro en Rampa:**
   - En la fila de la orden pulsar **\`🖨️ Ticket\`** (o desde **\`Detalle\`** ➔ **\`🖨️ Ver / Imprimir Ticket\`**) y luego **\`🖨️ Imprimir / PDF\`**.
   - El comprobante incluye encabezado fiscal, partidas con etiquetas \`[🏪 Caja]\` / \`[📦 Bodega]\`, Subtotal, IVA (13%), Total USD, importe recibido y cambio entregado. En órdenes **Mixtas** o **Rampa de Bodega**, genera automáticamente el talón desprendible **\`✂️ CORTE AQUÍ • VALE DE RETIRO EN RAMPA / BODEGA\`** con casillas de conteo de bultos, firma de *Cliente Recibí Conforme* y *Sello Despacho Bodega WMS*.
5. **Confirmar Entrega Física:** Cuando el cliente retira los bultos, confirmar desde **[17] WMS** (**\`✅ Confirmar Entrega en Rampa\`** / **\`✅ Confirmar Entrega en Mostrador\`**) o directamente en **[1] Ventas** con el botón verde **\`✓ Entrega Bodega\`**; la orden pasa a **\`Entregado\`** y la tarea WMS cierra en **\`Entregado en Rampa Bodega\`** o **\`Entregado en Mostrador\`**.

#### Tarea 1.3: Confirmar Cotización B2B en Firme y Disparar Surtido a Almacén (WMS)
1. **Acción inicial:** En la pestaña \`Cotizaciones\`, ubicar una orden creada bajo \`🚚 Envío por Logística\` (o recibida desde **[2] CRM**) y hacer clic en **\`⚡ Confirmar ➔ WMS\`**.
2. **Resultado en pantalla:**
   - El sistema valida y descuenta existencias de la sucursal en **[3] Inventario**.
   - El estado cambia a badge azul animado **\`En Preparación WMS\`** y muestra la alerta: \`Orden SO-XXXX confirmada exitosamente en [Sucursal]. Stock descontado en Kardex y tarea WMS-PK-XXX creada en WMS.\`
3. **Efecto de Integración:** Genera automáticamente la orden de surtido en **[17] WMS** para picking, empaque y posterior liberación a **[7] Logística** (\`TRK-NYT-XXXX\`).

#### Tarea 1.4: Emitir Factura Electrónica (\`🧾 Facturar ➔ CxC\`), Vencimiento Dinámico en CxC [8] y Cierre Automático en CRM [2]
1. **Acción inicial:** Sobre cualquier orden no cancelada (propia o con badge morado \`CRM: ...\`), hacer clic en el botón morado **\`🧾 Facturar ➔ CxC\`**.
2. **Resultado en pantalla:**
   - La columna *Facturación (CxC)* cambia al badge verde **\`✓ FAC-2026-XXXX\`**.
   - Se muestra la notificación confirmando folio fiscal, monto USD, **plazo de pago calculado**, **fecha exacta de vencimiento** y número de póliza contable generada.
3. **Efecto de Integración Automatizada:**
   - **[3] Inventario:** Descuenta existencias de la sucursal en Kardex si no se habían rebajado previamente.
   - **[8] CxC:** Crea el título de cobro calculando automáticamente los **días de crédito y la fecha de vencimiento (\`dueDate\`)** a partir de las **Condiciones de Pago** de la orden (\`Contado / Anticipado\` = 0 días / vence hoy; \`Crédito 15 días\` = +15 días; \`Crédito 30 días\` = +30 días) y actualiza el saldo del cliente en **[6] Business Partners**.
   - **[12] Contabilidad:** Dispara la **Póliza de Diario** cuadrada al centavo (Cargo \`1105-01 Clientes Nacionales CxC\`, Abono \`4101-01 Ventas\` y \`2108-01 IVA Trasladado 13%\`).
   - **[2] CRM (Sincronización Inversa Automática):** Si la orden provino de una oportunidad del CRM, el backend y el canal en vivo colocan automáticamente la etiqueta verde **\`✓ Facturada (FAC-2026-XXXX)\`** en la tarjeta y la mueven de **\`Ganado\`** a la columna **\`Facturado\`** del Kanban.

#### Tarea 1.5: Anulación Individual (\`✕ Anular\`) y Limpieza Total de Ventas y Facturas (Reinicio de Pruebas)
1. **Anulación individual:** En cualquier orden aún no facturada, hacer clic en **\`✕ Anular\`** y confirmar. La orden cambia a **\`Cancelada\`**, **reintegra automáticamente el inventario** a la sucursal en **[3] Inventario** (si ya había sido descontado, cerrando automáticamente cualquier pendiente de stock negativo) y cancela la tarea asociada en **[17] WMS**. Las órdenes ya facturadas bloquean la anulación directa y requieren Nota de Crédito en CxC.
2. **Limpieza total para reiniciar demostraciones:** En la barra superior del módulo, pulsar **\`Limpiar Ventas y Facturas\`** (\`POST /api/ventas/orders/clear-all\`) y confirmar el diálogo de seguridad.
3. **Resultado y control:** Elimina las órdenes de venta, facturas CxC, tareas WMS, guías de Logística y pólizas de ventas/facturación dejando el módulo en \`$0.00\` / \`0\` órdenes, **preservando intactos Inventario, Business Partners, Empleados y Configuración**, y notificando en vivo a **[2] CRM** (donde se habilita el botón de respaldo **\`Reenviar a Módulo 2\`** si se requiere regenerar un pedido).

#### Tarea 1.6: Facturación de SKUs en Negativo (Sin Existencias) y Enlace al Monitor de Regularización [3]
> **Caso de uso:** Cuando la mercadería llega físicamente a bodega/tienda antes de que Compras registre la factura DTE del proveedor, permite facturar sin detener caja dejando trazabilidad exacta para regularización automática al ingresar la compra.
1. **Activar la política (2 modalidades):**
   - **Global (persistente):** Pulsar en la cabecera de **[1] Ventas** el interruptor **\`🔒 Venta en Negativo: OFF\`** para pasarlo a **\`⚠️ Venta en Negativo: ON\`** (también disponible en **[3] Inventario** → Monitor de Negativos y en **[26] Configuración** → *Divisas y Parámetros Operativos*).
   - **Puntual por orden (sin activar globalmente):** Dentro del modal **\`+ NUEVA ORDEN / COTIZACIÓN\`**, al seleccionar un SKU sin existencias marcar la casilla **\`Autorizar esta venta en negativo\`** dentro del cuadro de alerta.
2. **Agregar SKU sin existencias y registrar la venta:**
   - Buscar el SKU agotado en el catálogo y pulsar el botón ámbar **\`⚠️ + En Negativo\`**; el modal muestra la proyección negativa (ej. \`0 → -5\`) y el aviso **\`Facturación en Negativo Autorizada\`**.
   - Confirmar con **\`⚠️ Registrar Venta Mostrador en Negativo\`** (o **\`⚠️ Registrar Orden en Negativo\`**) y emitir la factura con **\`🧾 Facturar ➔ CxC\`**.
3. **Resultado en pantalla y Efecto de Integración:**
   - La orden queda marcada con la insignia **\`⚠️ En Negativo\`** y el stock de la sucursal baja al saldo real negativo (ej. \`-5 unidades\`) con movimiento \`SALIDA_VENTA_NEGATIVO\` en Kardex **[3]**.
   - Se enciende inmediatamente el badge rojo **\`🔴 N SKU(s) en Negativo (-X)\`** en la cabecera de **[1] Ventas** y **[4] Compras**; al pulsarlo abre el **Monitor de Productos Facturados en Negativo** en **[3] Inventario** con el folio \`SO-2026-...\` y \`FAC-2026-...\` ya enlazados.
   - Al ingresar posteriormente la factura DTE, Orden de Compra (\`PO\`) o entrada directa en bodega, el stock negativo se compensa automáticamente (ej. \`-5 + 12 = +7\`), el CPP adopta el costo real de compra y el evento pasa al **\`✅ Historial de Regularizaciones\`**.

---

### [2] MÓDULO DE CRM (Embudo Comercial, Omnicanalidad & Oportunidades)
- **Ruta de Acceso:** \`/app/crm\` o Pestaña **[2] CRM** en el Workspace (Fase 2: Express).
- **Propósito:** Gestión integral del ciclo **Lead-to-Order (L2O)** mediante **Tablero Kanban de 6 Etapas** (\`Nuevo\` ➔ \`Contactado\` ➔ \`Calificado\` ➔ \`Cotizado\` ➔ \`Ganado\` ➔ **\`Facturado\`**) con persistencia centralizada en servidor y sincronización multi-navegador, **Bandeja Omnicanal** (WhatsApp Business directo, **Correo Electrónico Real** vía Resend/SendGrid/SMTP y recepción automática **IMAP**), **Cotización Formal / PDF desde Kardex**, auditoría de **Venta Perdida (5 causales)** e integración bidireccional en vivo con **[1] Ventas & Facturación**.
- **Estructura de la Consola (3 Vistas Principales y 6 KPIs en Vivo):**
  - **Selector de 3 Vistas:** **\`Tablero Kanban\`**, **\`Bandeja Omnicanal\`** (con contador de solicitudes pendientes) e **\`Indicadores: Cotizaciones vs Vendidas (BI)\`** (con banner superior de *Efectividad Comercial*, análisis por **\`📦 Por Códigos (SKU)\`** y desglose de causales de descarte).
  - **6 Tarjetas KPI en vivo:** \`OPORTUNIDADES ABIERTAS\`, \`VALOR DEL PIPELINE\`, \`TASA DE CIERRE\`, \`VELOCIDAD DE VENTA\`, \`TIEMPO DE RESPUESTA\` y \`GANADO ESTE MES\` (las métricas comerciales se conservan intactas al pasar oportunidades de \`Ganado\` a \`Facturado\`).
  - **Barra de herramientas:** **\`Filtrar\`** (búsqueda por proyecto/empresa, Ejecutivo, Prioridad y Etapa), **\`Vaciar Tablero\`** / **\`Restaurar Demo\`** y **\`+ NUEVA OPORTUNIDAD\`**.

#### Tarea 2.1: Registrar Nueva Oportunidad con Selector de Calendario, WhatsApp, BANT y Cotización Inicial
1. **Acción inicial:** Hacer clic en el botón superior derecho **\`+ NUEVA OPORTUNIDAD\`**.
2. **Pestaña \`1. Datos del Proyecto y Cliente\`:**
   - **Título de la Oportunidad / Proyecto:** Digitar \`Suministro Corporativo de Lotes Industriales Q4\`.
   - **Monto Estimado ($ USD):** Digitar \`18,500\`.
   - **Empresa / Razón Social:** Elegir pestaña **\`Business Partners\`** y utilizar el **buscador predictivo en tiempo real** escribiendo una letra, varias palabras o un número (nombre/razón social, código \`BP-001\` / \`PRV-AUTO-...\`, NIT, contacto o teléfono, con filtros \`Todos\` / \`Solo Clientes\`) para vincular un cliente de **[6] Business Partners** (autocompleta empresa, contacto, correo y teléfono), o pulsar **\`Escribir Manual\`** (o el atajo \`+ Usar "..." como Prospecto Manual\`) para registrar un prospecto nuevo (ej. \`Corporación Industrial del Pacífico S.A.\`).
   - **Etapa Inicial y Prioridad:** Seleccionar etapa (\`Nuevo\` a \`Facturado\`) y prioridad (\`🔴 Alta\`, \`🟡 Media\` o \`🟢 Baja\`).
   - **Selector Visual de Calendario:** Hacer clic en **\`Fecha de Cierre / Seguimiento\`** (por defecto hoy + 7 días) y **\`Fecha de Creación\`** (por defecto hoy) para elegir las fechas directamente desde el calendario desplegable, evitando errores de digitación manual.
   - **Contacto, WhatsApp y Sucursal:** Capturar **Contacto Principal**, **Correo Electrónico**, el campo dedicado **\`Teléfono / WhatsApp\`** (ej. \`+503 7890-1234\`), **Asesor Comercial** y **Sucursal de Registro**.
   - **Notas de Calificación BANT / Descripción:** Documentar Presupuesto (*Budget*), Autoridad (*Authority*), Necesidad (*Need*) y Horizonte de Compra (*Timing*).
3. **Pestaña \`2. Cotización Kardex (SKUs, Crédito/Contado, Entrega)\` (Opcional desde alta):** Definir desde la creación la **Condición de Pago** (\`Contado\`, \`Crédito 15/30/60 días\`), el **Tipo de Entrega** (\`Entrega en Sucursal\` o \`A Domicilio\`) y agregar SKUs del catálogo Kardex.
4. **Acción de confirmación:** Hacer clic en **\`✓ Guardar Oportunidad\`**.
5. **Resultado y Efecto de Integración:** La tarjeta aparece en el Kanban, actualiza los 6 KPIs en vivo y se guarda automáticamente en el servidor (\`/api/crm/deals\`), sincronizándose al instante entre pestañas y navegadores abiertos.

#### Tarea 2.2: Gestionar el Embudo Kanban de 6 Etapas, Sincronización Multi-Navegador y Bitácora
1. **Avance por las 6 columnas oficiales:** \`Nuevo\` ➔ \`Contactado\` ➔ \`Calificado\` ➔ \`Cotizado\` ➔ \`Ganado\` ➔ **\`Facturado\`** (columna verde esmeralda).
2. **Indicadores y acciones rápidas en cada tarjeta:** Verificar badges de prioridad y canal (\`Correo\`, \`WhatsApp\`, \`IG\`, \`Web\`), código de Business Partner, correo y WhatsApp, vista previa del último mensaje (\`📥 Cliente:\` / \`📤 NyTEX:\`), botones directos **\`Enviar WhatsApp\`** y **\`Ver Correos / Chat (N)\`**, contadores de actividades y SKUs, folio de pedido vinculado (\`SO-XXXX\`), badge verde **\`✓ Facturada\`** e íconos de eliminación individual o vaciado por columna.
3. **Bitácora de seguimiento:** Hacer clic sobre la tarjeta para abrir el expediente; cambiar de etapa desde la barra superior del modal y, en la pestaña **\`Seguimiento y Actividades\`**, registrar interacciones en el **Paso 2: Seleccionar Tipo de Contacto** (*Llamada, WhatsApp, Reunión Presencial, Videoconferencia, Correo, Envío de Muestras* — con accesos directos **\`Enviar WhatsApp ➔\`** y **\`Redactar y Enviar Correo ➔\`**) con minuta y fecha de próxima tarea.
4. **Persistencia multi-dispositivo:** Todos los cambios se persisten en el backend con control de versión optimista y se sincronizan automáticamente cada 5 segundos y al recuperar el foco de la ventana (con desplazamiento horizontal dedicado en móvil).

#### Tarea 2.3: Armar Cotización Predictiva desde Kardex y Vista Previa Formal / PDF
1. **Acción inicial:** Abrir la oportunidad desde el **\`Tablero Kanban\`** y entrar a la segunda pestaña **\`Cotización (Kardex) & Compra Parcial/Total\`**.
2. **Condiciones Comerciales:** Configurar **Condición de Pago**, **Tipo de Entrega** (\`🏢 Entrega en Sucursal (Mostrador)\` o \`🚚 A Domicilio (Logística / Flete)\`) y **Dirección de Despacho**.
3. **Agregar SKUs desde Kardex:** Utilizar la pestaña **\`Buscador por Código / Texto\`** (predictivo en tiempo real con existencias y precio de lista) o **\`Lista Completa\`**, ajustar Cantidad y Precio Unitario (ej. \`PT-TEL-101\` o \`SRV-CONS-01\`) y pulsar **\`Agregar SKU a Cotización\`**. El sistema actualiza los 4 KPIs de la cotización (*Total Cotizado*, *Comprado / Aprobado*, *Venta Perdida*, *Pendiente / Abierto*).
4. **Documento Formal de Cotización / Imprimir PDF:**
   - Pulsar **\`📄 Ver Cotización / PDF\`** (junto a \`Enviar Cotización por Correo\`) para abrir una vista previa limpia sin controles de búsqueda.
   - Revisar la hoja formal con membrete **NyTEX ERP · CRM**, folio (\`COT-XXXX\` / \`SO-XXXX\`), fecha de emisión y vigencia, datos del cliente, condiciones de pago/entrega, tabla de SKUs, Subtotal, IVA (13%), Total General USD y espacio de firmas.
   - Pulsar **\`Imprimir / Guardar PDF\`** para generar la hoja carta imprimible/descargable o **\`Enviar por Correo\`** para despacharla directamente al cliente.

#### Tarea 2.4: Registrar y Auditar Venta Perdida (Por SKU o Cotización Completa)
> **Ubicación y requisito previo:** La **Venta Perdida** se registra desde el expediente de la oportunidad en el **\`Tablero Kanban\`** (no desde la \`Bandeja Omnicanal\`, la cual muestra únicamente \`Ver Chat\` y \`✓ Finalizar\`). Además, la oportunidad debe tener **al menos un SKU agregado** en su cotización para poder registrar el motivo de no compra.

1. **Cambiar al Tablero Kanban:** En la barra superior del CRM hacer clic en **\`Tablero Kanban\`** (a la izquierda de *Bandeja Omnicanal*) o pulsar el botón **\`Ver Kanban\`**.
2. **Abrir el expediente y entrar a Cotización:** Hacer clic sobre la tarjeta de la oportunidad y seleccionar la segunda pestaña **\`Cotización (Kardex) & Compra Parcial/Total\`** (si la oportunidad aún no tiene productos cotizados, agregar primero al menos un SKU desde el buscador de Kardex en esa misma pestaña).
3. **Disparar el registro de Venta Perdida (2 opciones):**
   - **Por producto específico (compra parcial):** En la tabla *Desglose de SKUs Solicitados*, columna **Acciones**, hacer clic en el botón rojo de papelera (**\`🗑️\`** — *Eliminar SKU / Registrar Venta Perdida*) del artículo que el cliente descartó (en la misma fila también se puede aprobar con **\`✓\`** o restaurar a *Cotizado* con **\`↩\`**).
   - **Toda la cotización:** En la esquina superior derecha de la tabla de SKUs, presionar el botón rojo **\`Rechazar Toda la Cotización\`** (disponible mientras la oportunidad no haya sido enviada como pedido a **[1] Ventas**).
4. **Seleccionar causal obligatoria y confirmar:** En el modal emergente elegir una de las **5 razones oficiales de no compra**:
   - \`1. No compró por precio alto\`
   - \`2. No compró por la Marca\`
   - \`3. No compró porque no hay existencias\`
   - \`4. No compró porque quería crédito y no se le dio\`
   - \`5. No compra por mal servicio\`
   - Agregar notas u observaciones de respaldo y confirmar el registro.
5. **Resultado y dónde auditarla después:**
   - En la tabla de cotización el artículo cambia al badge rojo **\`Venta Perdida\`** mostrando su razón y nota, y en el **Tablero Kanban** la tarjeta muestra la etiqueta roja **\`Venta perdida\`**.
   - **Auditoría por oportunidad:** Consultar la tercera pestaña del mismo expediente (**\`Rastro & Auditoría Venta Perdida\`**), que muestra *Monto Total Solicitado*, *Comprado*, *Venta Perdida*, tasa de fuga y desglose por las 5 razones.
   - **Auditoría gerencial consolidada (BI):** Ingresar a la pestaña superior **\`Indicadores: Cotizaciones vs Vendidas (BI)\`** (incluyendo el análisis **\`📦 Por Códigos (SKU)\`**).

#### Tarea 2.5: Operar la Bandeja Omnicanal, WhatsApp Directo, Correo Real (Resend/SendGrid/SMTP) y Recepción IMAP
1. **Acción inicial:** Cambiar a la vista **\`Bandeja Omnicanal\`** (\`Omnichannel Live Hub\`) y usar las tarjetas KPI clicables (**\`⏳ Solo Pendientes\`**, **\`✓ Solo Finalizadas\`**, **\`💰 Cotizaciones\`**, **\`Consultas\`**, **\`Reclamos\`**) para priorizar leads y cumplir el SLA de respuesta (< 15 min).
2. **WhatsApp Business (Vinculación por Código QR y Envío Directo):**
   - **Botón dinámico de estado y Código QR (ubicado a la izquierda de \`Enviar a WhatsApp\`):** Este botón cambia automáticamente de etiqueta según el estado de la sesión comercial: cuando está **conectada** muestra **\`WhatsApp Activo (+503 6090-6926) ●\`**, y cuando está **desconectada** muestra **\`Vincular WhatsApp (QR)\`**.
   - Hacer clic sobre dicho botón (en cualquiera de sus dos estados) para abrir el modal **\`Conectar WhatsApp Business — Código QR\`**, donde se visualiza el código QR de enlace, el estado de la sesión (*En Línea* / *Esperando QR*) y la opción para desvincular o volver a vincular la línea comercial.
   - **Envío proactivo:** Pulsar **\`Enviar a WhatsApp\`** en la bandeja (o **\`Enviar WhatsApp\`** en cualquier tarjeta del Kanban), redactar el mensaje y abrir el enlace directo en \`web.whatsapp.com\` con el texto precargado; el envío queda registrado automáticamente en el hilo del cliente y en la bitácora.
3. **Envío Real de Correos Electrónicos (\`Enviar Correo\` / \`Enviar Cotización por Correo\`):**
   - Verificar destinatario(s) en *Para* (soporta múltiples correos separados por coma y autocompletado del navegador), elegir una plantilla rápida (*Cotización, Seguimiento, Confirmación*) y adjuntar documentos si aplica (hasta 8 MB).
   - Despachar vía servidor configurado (**Resend**, **SendGrid** o **SMTP**, o mediante cliente local \`mailto:\` como respaldo automático), quedando documentado en la pestaña **\`Correos & Chat\`** del expediente.
4. **Recepción Automática vía IMAP y Persistencia de Descartes:**
   - Pulsar **\`Sincronizar Correos (IMAP)\`** (o esperar el ciclo automático) para inyectar en el expediente las respuestas reales que los clientes envían a la casilla corporativa (\`POST /api/crm/email/sync\`). Para pruebas rápidas en vivo también están disponibles **\`Simular Mensaje Entrante\`** y el registro manual de respuesta entrante en el chat.
   - Al eliminar una conversación o pulsar **\`Vaciar Tablero\`**, los identificadores de correos descartados se guardan en el servidor (\`/api/crm/email/dismiss\`) para evitar que vuelvan a aparecer en futuras sincronizaciones IMAP.

#### Tarea 2.6: Cierre Ganado, Pase Automático a [1] Ventas y Transición Automática a la Columna \`Facturado\`
1. **Acción inicial:** En la pestaña **\`Cotización (Kardex) & Compra Parcial/Total\`**, pulsar **\`✓ Comprar Todos los SKUs\`** (para compra total) o aprobar SKUs individuales con **\`✓\`** y pulsar **\`🚀 Generar Pedido en Módulo 2\`** (puente directo hacia **[1] Ventas & Facturación**).
2. **Resultado inmediato:**
   - La oportunidad avanza automáticamente a la etapa **\`Ganado\`**.
   - Se crea sin recaptura la Orden de Venta **\`SO-2026-XXX\`** en **[1] Ventas & Facturación** con el cliente, sucursal, condiciones de pago, modalidad de entrega y SKUs precargados, mostrando el acceso directo **\`Ir a Facturar en Módulo 2 ➔\`**.
   - Si el pedido fue eliminado en una limpieza de Ventas y requiere regenerarse, el CRM habilita el botón de respaldo **\`Reenviar a Módulo 2\`**.
3. **Transición Automática a \`Facturado\`:**
   - Hacer clic en **\`Ir a Facturar en Módulo 2 ➔\`** y ejecutar **\`🧾 Facturar ➔ CxC\`** en **[1] Ventas**.
   - Al volver al Tablero Kanban del CRM, verificar que el sistema colocó automáticamente la etiqueta verde **\`✓ Facturada\`** con el folio fiscal (\`FAC-2026-XXXX\`) y trasladó la tarjeta de **\`Ganado\`** a la columna **\`Facturado\`**, manteniendo intactos los KPIs *Tasa de Cierre* y *Ganado este mes*.

---

### [3] MÓDULO DE INVENTARIO Y STOCK
- **Ruta de Acceso:** \`/app/inventario\` o Pestaña **[3] Inventario** en el Workspace.
- **Propósito:** Catálogo maestro de artículos (SKUs), control de existencias multi-sucursal, niveles Mín/Máx, precios de venta, recepción física 3-Way Match, armado/desarmado de **Canastas / Kits Multi-SKU promocionales** y valorización CPP/PEPS.

#### Tarea 3.1: Alta de Nuevo Artículo en Catálogo Maestro (SKU)
1. **Acción inicial:** Hacer clic en el botón superior derecho **\`+ NUEVO SKU / PRODUCTO\`**.
2. **Campos a registrar en el modal (\`Alta de Nuevo SKU en Inventario\`):**
   - **Código SKU:** Digitar \`MP-HIL-501\`.
   - **Categoría:** Seleccionar \`Materia Prima\` (opciones: *Materia Prima, Insumo Químico, Producto Terminado, Inventario para Vender (Mercadería), Empaque*).
   - **Nombre / Descripción del Material:** Digitar \`Materia Prima Sintética Grado Industrial MP-02\`.
   - **Stock Inicial:** Digitar \`1,200\`.
   - **Stock Mínimo (Alerta de Reorden):** Digitar \`300\`.
   - **Stock Máximo:** Digitar \`3,000\` (opcional; se muestra junto al mínimo en la columna *Stock Mín / Máx* y en la exportación CSV).
   - **Unidad Medida:** Digitar \`kg\` (o \`metros\`, \`piezas\`, \`rollos\`).
   - **Sucursal Inicial y Ubicación / Rack:** Seleccionar \`Sucursal Central (San Salvador)\` y digitar \`Rack A-05\`.
   - **Costo Unitario ($ USD):** Digitar \`85.50\`.
   - **Precio de Venta ($ USD):** Dejar en blanco o digitar \`120.00\` (al capturar ambos valores, el modal calcula automáticamente el indicador de **\`Margen %\`** en vivo).
3. **Acción de confirmación:** Hacer clic en el botón azul **\`Guardar en Inventario\`**.
4. **Resultado en pantalla y Efecto de Integración:**
   - El nuevo SKU aparece en la tabla con badge verde de *Stock Óptimo*, columna **\`Stock Mín / Máx\`** (\`Mín: 300 kg\` / \`Máx: 3000 kg\`), **\`Costo Unit\`** y **\`• P. Venta\`**, aumentando el valor total del inventario en \`$102,600.00\`.
   - Si se definió **Precio de Venta ($)**, los módulos **[1] Ventas**, **[2] CRM** y **[8] CxC** utilizan automáticamente ese precio real al cotizar o facturar el SKU.

#### Tarea 3.2: Registrar Ajuste Manual de Inventario (Entrada / Salida / Merma)
1. **Acción inicial:** Hacer clic en **\`📥 ENTRADA / INGRESO DE STOCK\`** (o en los botones de cada fila **\`+ Entrada\`** y **\`- Merma\`**, que abre el modal **\`Registro de Salida / Merma Operativa\`**).
2. **Campos a registrar en el modal:**
   - **Seleccionar SKU / Material y Sucursal:** Seleccionar el SKU (ej. \`MP-HIL-501\` o \`PT-TEL-101\`) y la **\`SUCURSAL ORIGEN / DESTINO\`** a afectar (el recuadro informativo muestra la existencia disponible en esa sucursal y el total consolidado de la empresa).
   - **Cantidad / Cantidad a Rebajar:** Digitar las unidades a sumar o descontar (ej. \`100\` en entrada o \`2\` en salida/merma).
   - **\`FOLIO / REFERENCIA\` *(en Salida / Merma Operativa)*:**
     - **Significado:** Código o número del **documento interno de respaldo** que justifica la rebaja de inventario ante auditoría y queda grabado en la columna de referencia del **Kardex** (\`SALIDA_MERMA\`).
     - **Qué se debe escribir:** Un identificador corto del comprobante interno, por ejemplo:
       - \`ACTA-MERMA-001\` — Acta de merma, desecho o destrucción autorizada.
       - \`REP-ROT-2026-04\` — Reporte de rotura o daño físico en bodega.
       - \`CONTEO-SS-DIC26\` — Hoja de conteo físico / ajuste de inventario.
       - \`VALE-MUESTRA-12\` — Vale de salida interna o muestra comercial.
     - **Opcionalidad:** Si se deja vacío, NyTEX genera automáticamente un folio correlativo \`AJ-SAL-XXXX\` en el Kardex.
   - **\`MOTIVO / CAUSA DE LA MERMA\` (o Motivo de Entrada):** Seleccionar el *porqué* del movimiento (*Entrada Directa, Merma por Defecto de Calidad / Desecho, Daño / Rotura, Ajuste Negativo por Conteo Físico / Faltante, Consumo Interno*). **Buena práctica:** usar **\`MOTIVO / CAUSA\`** para indicar *la razón* de la salida y **\`FOLIO / REFERENCIA\`** para indicar *el código de acta o reporte* que la respalda.
3. **Acción de confirmación:** Hacer clic en **\`Confirmar Entrada en Almacén\`** o **\`Confirmar Salida / Merma\`**.
4. **Resultado en pantalla:** El stock por sucursal y consolidado se actualiza en tiempo real y queda auditado en el modal **\`📜 Kardex\`** del SKU junto con su **\`Folio / Referencia\`**.
5. **Efecto de Integración:** Genera en **[12] Contabilidad** la póliza de variación de existencias.

#### Tarea 3.3: Recepción Física y Validación 3-Way Match en Bodega (Órdenes de Compra OC-PO & DTEs)
1. **Acción inicial:** Al ingresar a **[3] Inventario**, verificar el **banner de alerta ámbar** superior (o hacer clic en el botón **\`📦 RECEPCIONES BODEGA (OC & DTE)\`**) para abrir la **\`Bandeja de Recepciones Bodega\`**, donde se listan todas las órdenes de compra (\`REC-PO-...\`) y facturas DTE (\`REC-DTE-...\`) en estado \`Pendiente Bodega\`.
   - **¿Cómo hacer aparecer una Orden de Compra (\`OC-PO\`) si el indicador superior \`PENDIENTES DE BODEGA\` muestra \`0 OC-PO • X DTE\`?**
     1. En la barra superior de **[3] Inventario**, hacer clic en **\`Ir a Compras [4]\`**.
     2. En **[4] Compras**, ubicar una Orden de Compra aún no recibida — o crear una nueva con **\`+ NUEVA ORDEN DE COMPRA (PO)\`**.
     3. En la fila de esa orden, hacer clic en el botón **\`📤 Enviar a Bodega (Validación Física)\`**.
     4. La orden cambiará a estado **\`Pendiente Recepción Bodega\`** y mostrará el botón ámbar **\`📦 Validar en Bodega [3] ➔\`**; al pulsarlo regresas directo a esta bandeja (manteniendo el Workspace Integrado) con el contador en **\`1 OC-PO\`** y la tarjeta **\`REC-PO-...\`** resaltada arriba como **PASO 1 DE 2** (con filtro rápido de origen **\`Todos | 🛒 Órdenes OC-PO | 📧 Facturas DTE\`** y sin abrir el modal de golpe).
2. **Abrir el modal de conteo físico desde la tarjeta pendiente:** En la parte derecha de cualquiera de las tarjetas de la bandeja (por ejemplo, \`REC-PO-2026-...\` o \`REC-DTE-2026-0012-89\`), hacer clic en el botón verde **\`📦 Validar Conteo Físico OC\`** (si es una Orden de Compra \`OC-PO\`) o **\`📦 Confirmar Bodega & Kardex\`** (si es un documento \`DTE\`).
3. **Captura del conteo físico real (PASO 2 DE 2 dentro del modal \`Confirmación Física de Bodega & Homologación de Kardex\`):**
   - *Nota de ubicación:* Estos campos no se ven en la bandeja general; aparecen automáticamente en la parte superior del modal al hacer clic en el botón verde **\`📦 Confirmar Bodega & Kardex\`** (o **\`📦 Validar Conteo Físico OC\`** si es Orden de Compra) ubicado a la derecha de cada tarjeta (ej. \`REC-DTE-2026-0012-89\`).
   - *(Diferencia clave según tipo de documento — Entradas de Compra vs. Nota de Crédito \`DTE-05\`):*
     - **Entradas de Compra (\`DTE-03\`, \`DTE-01\`, \`DTE-04\` u Orden de Compra \`OC-PO\` — etiqueta verde \`📥 Entrada Compra (+Stock)\`):** Aquí sí ingresa mercadería al andén. En **\`CANT. FÍSICA RECIBIDA\`** se digita exactamente lo contado (si la entrega es incompleta o no llegó nada de una partida, digitar la cantidad real menor o incluso **\`0\`** para activar el control de faltantes **3-Way Match**).
     - **Notas de Crédito (\`DTE-05\`) — Tres caminos según naturaleza del documento:**
       1. *Descuento comercial general no inventariable (ej. \`DCTO.POR VOLUMEN EN COMPRA\`, pronto pago o bonificación global):* **NO** crear un SKU falso ni usar devolución física. El modal detecta automáticamente el concepto y muestra el aviso **\`💡 Descuento comercial / concepto no físico detectado\`** con el botón **\`🚫 Omitir Recepción Completa (No Inventariable)\`** (también disponible como botón **\`Omitir\`** en la tarjeta de la bandeja). La rebaja ya quedó aplicada en **[12] Contabilidad** y **[9] CxP**.
       2. *Descuento o ajuste de precio aplicado a un SKU real en stock (sin mover unidades):* Seleccionar arriba **\`💲 Solo Descuento / Ajuste de Precio (Sin mover unidades)\`**, buscar y vincular el SKU existente en **\`SKU INTERNO NYTEX *\`** y confirmar (mantiene intacto el stock físico y recalcula solo el **CPP**).
       3. *Devolución física real de mercadería hacia el proveedor:* Seleccionar **\`↩️ Devolución Física de Mercadería\`**, vincular el SKU existente y digitar en **\`CANT. FÍSICA A DEVOLVER\`** una cantidad **mayor a \`0\`** (no se permite devolver \`0\` unidades; requiere stock disponible suficiente para rebajar el Kardex).
   - En el recuadro gris de 3 columnas superior, verificar **\`RESPONSABLE DE BODEGA\`**, **\`ALMACÉN / BODEGA DESTINO\`** y documentar **\`OBSERVACIONES DE CONTEO FÍSICO\`** (ej. *"Cajas completas y selladas sin daños"*).
   - En cada partida, homologar el artículo mediante **\`🔗 Vincular a SKU Existente\`** utilizando el **buscador predictivo \`SKU INTERNO NYTEX *\`** (basta escribir cualquier letra, número o parte del nombre del producto para filtrar al instante y elegir con clic o \`↑ ↓ Enter\`) o pulsar **\`+ Crear SKU Nuevo en Catálogo\`**, definir el **\`FACTOR CONVERSIÓN (1 = N UNIDADES)\`** (ej. 1 fardo = 4 unidades internas) y dejar activa la casilla **\`Recordar homologación y factor para futuras compras\`** (o marcar \`Omitir esta línea\` si es flete/servicio no inventariable).
   - Confirmar la cantidad correspondiente (**\`CANT. FÍSICA RECIBIDA\`** en compras \`DTE-03/01/04\` y \`OC-PO\`, o **\`CANT. FÍSICA A DEVOLVER\`** mayor a \`0\` en devoluciones físicas \`DTE-05\`) y revisar la tarjeta derecha **\`IMPACTO EN KARDEX (CPP)\`**.
4. **Verificación física obligatoria y acción de confirmación:**
   - Marcar obligatoriamente la casilla inferior **\`☑ Confirmo que revisé y conté físicamente los productos y cantidades en Bodega [3]\`** (sin marcarla, el botón de confirmación permanece deshabilitado).
   - Hacer clic en el botón verde inferior del modal:
     - En **Órdenes de Compra (\`OC-PO\`):** **\`✅ Confirmar Conteo Físico → Kardex, CxP y Contabilidad\`**.
     - En **Facturas / Documentos \`DTE\`:** **\`✅ Confirmar Recepción y Actualizar Kardex\`**.
5. **Resultado en pantalla y Efecto de Integración:**
   - **Comprobante inmediato post-confirmación:** La bandeja cambia automáticamente al filtro **\`Aplicado a Kardex\`** (o **\`Parcial (Con Faltante)\`**) manteniendo visible su documento recién validado (sin saltar a otros DTEs pendientes) y despliega una tarjeta verde resumen con los folios generados y el acceso directo **\`💳 Ir a CxP [9]\`**.
   - **En Órdenes de Compra (\`OC-PO\`):** Ingresa al **Kardex [3]** (recalculando CPP según Art. 142-A C.T.), asienta la **Póliza de Provisión (Diario)** en **[12] Contabilidad** (\`2101-01-XX\`) y provisiona **[9] CxP** con **saldo pendiente real** (\`Al Corriente\` si es Crédito o \`Por Vencer\` / \`Contado (Pago Inmediato)\` si es Contado) **exclusivamente por las unidades físicamente contadas** (nunca auto-liquidada por Bodega). Si faltaron unidades, la OC queda en estado \`Recibida Parcial (Con Faltante)\` para recibir posteriormente con **\`📥 Recibir Faltante Pendiente\`** o cerrar el saldo con **\`🚫 Cerrar Saldo Faltante OC\`**.
   - **En Facturas DTE (\`DTE-03/01\`):** Ingresa al Kardex solo lo recibido; si hubo faltante, reclasifica automáticamente el costo neto faltante a la cuenta puente \`1104-09 Reclamos a Proveedores\` en **[12] Contabilidad** y activa la retención \`En Disputa / Faltante\` en **[9] CxP** hasta entrega complementaria o cierre con Nota de Crédito (\`DTE-05\`).

#### Tarea 3.4: Armado de Canastas / Kits Promocionales Multi-SKU (\`🧺 ARMAR KIT / CANASTA\`)
> **Caso de uso:** Permite crear nuevos códigos SKU unificados a partir de 2, 10, 20 o más SKUs ya existentes (ej. canastas navideñas, combos promocionales o paquetes por tamaño), descontando automáticamente las existencias de cada SKU individual y consolidándolas en un solo SKU listo para vender.

1. **Acción inicial:** En la barra superior de **[3] Inventario**, hacer clic en el botón naranja **\`🧺 ARMAR KIT / CANASTA\`**.
2. **Sección 1 — Datos del Nuevo SKU Unificado (Canasta / Kit):**
   - **Código SKU Canasta:** Digitar un identificador único (ej. \`KIT-CAN-NAV-10\` para canasta de 10 productos o \`KIT-CAN-PREM-20\` para canasta de 20 productos).
   - **Nombre del Producto / Canasta:** Digitar el nombre comercial personalizado (ej. \`Canasta Navideña Familiar (10 Productos)\`).
   - **Promoción / Temporada:** Digitar el nombre de campaña para trazabilidad futura (ej. \`Navidad 2026\`).
   - **Sucursal de Armado, Categoría y Ubicación:** Elegir la sucursal (ej. \`Sucursal Central (San Salvador)\`), categoría (\`Kit / Canasta (Promoción)\` o \`Inventario para Vender\`) y rack (\`Zona Kits / Promociones\`).
   - **Canastas a Armar, Unidad y Mín/Máx:** Digitar la cantidad de canastas a producir (ej. \`10\`), unidad (\`canastas\`), stock mínimo (\`2\`) y stock máximo (\`50\`).
3. **Sección 2 — Agregar SKUs Individuales (Receta de la Canasta):**
   - Utilizar el buscador de la izquierda (\`🔍 Buscar SKU por código o nombre...\`) donde se muestra la existencia disponible real de cada artículo en la sucursal elegida.
   - Pulsar **\`+ Añadir\`** sobre cada SKU a incluir (se pueden agregar 10, 20 o los SKUs necesarios) y definir en la tabla derecha la **\`Cant./Canasta\`** de cada uno.
   - Verificar en tiempo real las columnas **\`Total a Retirar\`** (\`Cant./Canasta × Canastas a Armar\`), **\`Disp. Sucursal\`** y el indicador **\`Máx. armable\`** (el sistema impide confirmar si algún SKU individual no tiene existencia suficiente).
4. **Sección 3 — Costos y Precio de Venta:**
   - Revisar el **\`Costo Unitario ($ USD)\`** auto-calculado por la suma de los componentes (editable si desea añadir costo de canasta/empaque).
   - Digitar el **\`Precio de Venta ($ USD)\`** de la canasta (con cálculo de **\`Margen %\`** en vivo).
5. **Acción de confirmación:** Hacer clic en **\`🧺 Crear Canasta y Retirar SKUs\`**.
6. **Resultado en pantalla y Efecto de Integración:**
   - **Descuento automático en SKUs individuales:** Retira las unidades exactas de cada SKU componente en la sucursal seleccionada y registra en su Kardex el movimiento **\`ARMADO KIT SALIDA\`** con folio \`KIT-ARM-XXXXX\`.
   - **Alta de la Canasta:** Crea el nuevo SKU con distintivo **\`🧺 KIT (N SKUs)\`** (filtrable desde **\`🧺 Kits / Canastas\`** e **\`Inventario para Vender\`**), registra su **\`ARMADO KIT ENTRADA\`** en Kardex y lo deja **disponible para vender inmediatamente** en **[1] Ventas**, **[2] CRM** y **[8] CxC**.
   - **Armado adicional en marcha:** Si la campaña demanda más unidades, presionar **\`+ Armar\`** directamente en la fila de la canasta para armar más unidades con la misma receta sin volver a capturarla.

#### Tarea 3.5: Desarmado de Canastas Sobrantes y Eliminación al Fin de Promoción (\`🔓 Desarmar / Eliminar\`)
1. **Acción inicial:** Al concluir una temporada o promoción con canastas sin vender, ubicar el SKU de la canasta en la tabla de **[3] Inventario** y hacer clic en el botón **\`🔓 Desarmar / Eliminar\`**.
2. **Elegir modalidad de desarmado en el modal:**
   - **Opción A — \`🗑️ Fin de Promoción: Desarmar y Eliminar SKU\` (Recomendada al cierre):** Desarma automáticamente todas las canastas sobrantes en cada sucursal donde exista stock, regresa cada SKU individual a su existencia correspondiente, elimina el SKU de canasta del catálogo activo y conserva la receta e indicadores en el historial permanente.
   - **Opción B — \`↩️ Desarmado Parcial (Mantener SKU Activo)\`:** Permite seleccionar una sucursal y desarmar únicamente una cantidad parcial de canastas, manteniendo el SKU de canasta vigente.
3. **Verificación previa y motivo:** Revisar la tabla **\`Existencias que Regresarán al Inventario Individual\`** (mostrando en verde \`+cantidad\` por cada SKU componente) y confirmar o editar el **Motivo / Observación** (ej. \`Fin de promoción - devolución de canastas sobrantes\`).
4. **Acción de confirmación:** Hacer clic en **\`🔓 Desarmar y Eliminar Canasta\`** (o **\`↩️ Desarmar y Reintegrar\`**).
5. **Resultado en pantalla y Efecto de Integración:**
   - Cada SKU individual incrementa inmediatamente su stock en la sucursal original y registra el movimiento verde **\`DESARMADO KIT REINGRESO\`** (\`KIT-DES-XXXXX\`) en su **Kardex**.
   - El SKU de canasta desaparece del catálogo activo de Inventario y Ventas (si se eligió eliminación), sin perder ningún rastro de auditoría.

#### Tarea 3.6: Trazabilidad Histórica y Reutilización de Recetas para Futuras Promociones (\`📜 HISTORIAL KITS\`)
1. **Acción inicial:** Hacer clic en el botón superior **\`📜 HISTORIAL KITS\`** en **[3] Inventario**.
2. **Consulta y auditoría de campañas:** Filtrar por **\`Todas\`**, **\`Activas\`** o **\`Finalizadas / Eliminadas\`**, o buscar por código SKU, nombre de canasta, temporada o cualquier SKU componente.
3. **Indicadores permanentes de cada promoción:** Verificar el resumen **Armadas**, **Vendidas**, **En Stock**, **Desarmadas (Devueltas)**, **Costo Unit.** y **P. Venta**; pulsar **\`▾ Ver Receta y Bitácora\`** para inspeccionar todos los SKUs que integraron la canasta y los folios cronológicos \`KIT-ARM-...\` / \`KIT-DES-...\`.
4. **Relanzar en futuras promociones con 1 clic:** Hacer clic en **\`🔄 Reutilizar Receta\`** sobre cualquier canasta histórica (activa o eliminada) para precargar automáticamente todos sus SKUs y cantidades en el modal **\`Armar Kit / Canasta\`**, ajustar el nuevo código/temporada y armar la nueva campaña en segundos.

#### Tarea 3.7: Indicador de Productos Facturados en Negativo y Regularización Automática al Ingresar Compra / DTE (\`🔴 FACTURADOS EN NEGATIVO\`)
1. **Abrir el Monitor de Negativos:** En **[3] Inventario**, hacer clic en el botón carmesí **\`🔴 FACTURADOS EN NEGATIVO (N)\`**, en el banner rojo de alerta, en la 5ª tarjeta KPI **\`Facturados en Negativo\`** o directamente en el badge rojo **\`🔴 N SKU(s) en Negativo (-X)\`** visible en la cabecera de **[1] Ventas** y **[4] Compras** (también puede filtrarse la tabla con **\`🔴 Solo Stock Negativo\`**).
2. **Inspeccionar SKUs y Facturas pendientes:** En la pestaña **\`🔴 SKUs en Negativo Pendientes de Ajuste\`**, verificar el saldo negativo real por sucursal (ej. \`-5 unidades\`), las órdenes y facturas que lo originaron (\`SO-2026-XXX\` / \`FAC-2026-XXXX\`) y el costo estimado al momento de la venta.
3. **Regularizar automáticamente al ingresar la compra (3 caminos):**
   - **Vía Factura DTE o Orden de Compra (PO):** Pulsar **\`📥 Ajustar con Factura / OC\`** para confirmar el conteo físico en la *Bandeja de Recepciones Bodega* (o resolver un faltante pendiente).
   - **Vía Entrada Directa en Almacén:** Pulsar **\`➕ Ingreso Directo (+déficit)\`** para precargar SKU, sucursal y unidades exactas a regularizar y pulsar **\`Confirmar Entrada en Almacén\`**.
4. **Resultado automático y auditoría:**
   - El sistema compensa el stock desde el valor negativo real (ej. \`-5 + 12 = +7\`), adopta limpiamente el costo real de compra en el **CPP** cuando el saldo previo era \`<= 0\`, registra entregas parciales como \`Parcialmente Regularizado\` y al saldar el 100% traslada el evento a **\`✅ Historial de Regularizaciones\`** detallando documento regularizador (\`PO\` / \`DTE\`), costo estimado vs. costo real y variación de costo, con trazabilidad completa en **\`📜 Kardex\`**.

---

### [4] MÓDULO DE COMPRAS & ABASTECIMIENTO (Procure-to-Pay)
- **Ruta de Acceso:** \`/app/compras\` o Pestaña **[4] Compras** en el Workspace (identificado como **Módulo [4] NyTEX Compras & Abastecimiento** en total sincronía con el menú lateral *Flujo Integrado*).
- **Propósito:** Emisión de Órdenes de Compra (PO) con buscadores predictivos y condiciones de pago precargadas de **[6] Business Partners** (editables por OC), despacho a validación física en **[3] Bodega** (segregación estricta en 2 pasos) y gestión del **Buzón DTE Correo (Proveedores)** compartido con **[12] Contabilidad**.

#### Tarea 4.1: Crear Orden de Compra (PO) a Proveedor
1. **Acción inicial:** En la pestaña **\`🛒 Órdenes de Compra (PO)\`**, hacer clic en el botón **\`+ NUEVA ORDEN DE COMPRA (PO)\`**.
2. **Campos a registrar en el modal:**
   - **Proveedor (Business Partner):** Usar el buscador predictivo letra a letra / número a número (nombre, código o NIT) para seleccionar \`PRV-001 | Suministros Industriales del Norte S.A.\`.
   - **Condiciones de Pago (Precargadas de [6] Business Partners y Editables):** El sistema carga automáticamente el plazo contractual del proveedor (ej. \`Neto 30 días\`, \`Crédito 45 días\` o \`Contado (Pago Inmediato)\`), permitiendo ajustarlo para esa OC puntual. En ambos casos (Crédito o Contado), al confirmarse en bodega nacerá un pasivo **pendiente de pago** en **[9] CxP** (\`Al Corriente\` si es Crédito o \`Por Vencer\` si es Contado) hasta que Finanzas disperse fondos en **[10] Tesorería**.
   - **Fecha Prometida de Entrega:** Seleccionar fecha programada.
   - **Partida 1 (Buscador predictivo de SKU):**
     - **SKU:** Escribir código o nombre para elegir \`MP-MAT-101 | Materia Prima Base A\`
     - **Cantidad:** Digitar \`500\` kg
     - **Precio Unitario ($):** Verificar \`125.00\` (Subtotal: $62,500.00)
   - **Partida 2 (clic en \`+ Agregar Insumo\`):**
     - **SKU:** Elegir \`MP-MAT-202 | Componente Industrial B\`
     - **Cantidad:** Digitar \`200\` kg
     - **Precio Unitario ($):** Verificar \`138.00\` (Subtotal: $27,600.00)
   - **Resumen:** Subtotal \`$90,100.00\` + IVA (13%) \`$11,713.00\` = Total \`$101,813.00\`.
3. **Acción de confirmación:** Hacer clic en **\`Emitir Orden de Compra\`**.
4. **Resultado en pantalla:** La orden aparece con folio \`PO-YYYY-XXX\` y estatus **\`Aprobada\`**. **Aún no modifica inventario, CxP ni contabilidad.**

#### Tarea 4.2: Recepción en 2 Pasos — Envío a Validación Física en Bodega [3] (Segregación de Funciones)
1. **Paso 1 — Desde [4] Compras:** Sobre la orden en estado \`Aprobada\`, hacer clic en el botón **\`📤 Enviar a Bodega (Validación Física)\`**.
   - **Resultado inmediato:** El estado de la PO cambia a badge ámbar **\`Pendiente Recepción Bodega\`** con su folio \`REC-PO-YYYY-XXX\` y botón **\`📦 Validar en Bodega [3] ➔\`**. **Cero impacto prematuro en stock, CxP ni Contabilidad** hasta que bodega cuente físicamente.
2. **Paso 2 — Desde [3] Inventario (Bodega) — PASO 1 DE 2 y PASO 2 DE 2:**
   - Al pulsar **\`📦 Validar en Bodega [3] ➔\`** (permaneciendo dentro del Workspace), se abre la **Bandeja de Recepciones Bodega** con su OC resaltada arriba (**PASO 1 DE 2**, filtro de origen \`Todos | 🛒 Órdenes OC-PO | 📧 Facturas DTE\`, sin abrir el modal de golpe).
   - El almacenista pulsa **\`📦 Validar Conteo Físico OC\`** (**PASO 2 DE 2**), revisa/ajusta \`Cant. Física Recibida\`, marca la casilla obligatoria **\`☑ Confirmo que revisé y conté físicamente los productos y cantidades en Bodega [3]\`** y pulsa **\`✅ Confirmar Conteo Físico → Kardex, CxP y Contabilidad\`**.
   - Al confirmar, la bandeja cambia automáticamente a **\`Aplicado a Kardex\`** (o **\`Parcial (Con Faltante)\`**) y muestra un **comprobante verde post-confirmación** con el botón directo **\`💳 Ir a CxP [9]\`** (sin saltar a otros DTE pendientes).
3. **Efecto de Integración Automatizada (disparado exclusivamente al confirmar Bodega [3]):**
   - **[3] Inventario:** Incrementa el Kardex únicamente por las unidades físicamente recibidas, recalcula el Costo Promedio Ponderado (CPP) y **regulariza automáticamente** cualquier saldo previo en negativo (\`NegativeStockAdjustment\`) adoptando el costo real de compra.
   - *(Indicador en cabecera de **[4] Compras**: cuando existen productos vendidos en negativo pendientes de ingreso, se muestra el badge rojo **\`🔴 N SKU(s) en Negativo (-X)\`** con acceso directo al Monitor de **[3] Inventario** para priorizar su OC o DTE).*
   - **[9] CxP:** Genera automáticamente la cuenta por pagar (\`CXP-YYYY-XXX\`) con **saldo íntegro pendiente de pago** por lo recibido (\`Al Corriente\` si es Crédito; \`Por Vencer\` con etiqueta \`Contado (Pago Inmediato)\` si es Contado). Nunca se marca \`Liquidada\` sin dispersión real en Tesorería [10].
   - **[12] Contabilidad:** Emite la **Póliza de Provisión de Compra (Diario)** cuadrada al centavo (\`DEBE 1106-01 + 1108-01 / HABER 2101-01-XX\` subcuenta del proveedor). La **Póliza de Egreso** se genera únicamente al ejecutar **\`💳 Programar Pago\`** en **[9] CxP / [10] Tesorería**.
   - **[4] Compras:** Actualiza la PO a **\`Recibida en Almacén\`** (o **\`Recibida Parcial (Con Faltante)\`** si faltaron unidades; si Bodega rechaza/omite la recepción, la PO regresa limpiamente a **\`Aprobada\`**).

#### Tarea 4.3: Operar el Buzón DTE Correo (Proveedores) Compartido con [12] Contabilidad
1. **Acción inicial:** En **[4] Compras**, cambiar a la pestaña **\`📥 Buzón DTE Correo (Proveedores)\`** (sincronizada al 100% en tiempo real con **[12] Contabilidad**).
2. **Sincronización IMAP o Carga Directa:**
   - Pulsar **\`🔄 Sincronizar Correo IMAP\`**: el sistema revisa el correo corporativo configurado y despliega una **notificación flotante (toast)** en la esquina inferior derecha (*"Sincronización IMAP completada: X correos revisados, Y facturas contabilizadas, Z en cuarentena, W duplicadas"*).
   - O pulsar **\`📤 Subir JSON / PDF DTE\`** para cargar uno o múltiples archivos oficiales \`.json\` / \`.pdf\` de proveedores simultáneamente.
3. **Blindaje Anti-Duplicidad y Trazabilidad de Origen:**
   - Cada documento muestra su etiqueta de módulo de ingreso (**\`📍 Compras [4]\`** o **\`📍 Contabilidad [12]\`**).
   - El servidor bloquea estrictamente cualquier duplicado (**HTTP 409**) comparando UUID (\`codigoGeneracion\`), \`numeroControl\`, facturas existentes en **[9] CxP** y pólizas en **[12] Contabilidad** — sin importar desde cuál de los dos módulos se intente cargar.
   - Si un DTE entrante hace referencia a una Orden de Compra (\`PO-XXXX\`) ya recibida/facturada en Bodega, se envía automáticamente a **Cuarentena** para revisión y evitar doble contabilización.

---

### [5] MÓDULO DE PRODUCCIÓN (Manufactura Industrial)
- **Ruta de Acceso:** \`/app/produccion\` o Pestaña **[5] Producción** en el Workspace.
- **Propósito:** Plan Maestro de Manufactura, órdenes de tejeduría (OP), consumo de lista de materiales (BOM) y liquidación de producto terminado.

#### Tarea 5.1: Programar Nueva Orden de Producción (OP)
1. **Acción inicial:** Hacer clic en el botón **\`+ Nueva Orden de Fabricación (OP)\`**.
2. **Campos a registrar en el modal:**
   - **SKU a Producir:** Digitar o seleccionar \`PT-TEL-101\`.
   - **Descripción del Producto:** \`Lote Producto Terminado Modelo Alfa (PT-101)\`.
   - **Cantidad Objetivo:** Digitar \`30\` (rollos).
   - **Unidad de Medida:** \`rollos\`.
   - **Centro de Trabajo / Maquinaria:** Seleccionar \`Línea de Producción Automatizada #3 - Planta 1\`.
   - **Operador Responsable:** Digitar \`Ing. Miguel Tejeduría\`.
   - **Lista de Materiales Estándar (BOM):** Verificar consumos unitarios:
     - Hilo de Algodón 30/1: \`3.0 kg/rollo\` (Total lote: 90 kg).
     - Hilo de Poliéster 150D: \`1.5 kg/rollo\` (Total lote: 45 kg).
     - Tinte Reactivo Azul Marino: \`0.4 L/rollo\` (Total lote: 12 L).
3. **Acción de confirmación:** Hacer clic en el botón verde **\`Programar Producción\`**.
4. **Resultado en pantalla:** La OP queda registrada con el folio \`OP-XXXX\` en estado amarillo **\`Planificada\`**.

#### Tarea 5.2: Iniciar Fabricación (Consumo y Descuento de Materias Primas)
1. **Acción inicial:** En la tabla de órdenes de producción, hacer clic en el botón azul **\`⚙️ Iniciar Fabricación (Descontar Insumos)\`**.
2. **Resultado en pantalla:**
   - El estado de la OP cambia a badge azul **\`En Proceso\`**.
   - Aparece la notificación: \`Producción iniciada. Materias primas reservadas y descontadas del almacén.\`
3. **Efecto de Integración:**
   - Descuenta en **[3] Inventario** los insumos y materias primas del lote.
   - Genera en **[12] Contabilidad** la **Póliza de Traspaso a Producción en Proceso** (WIP).

#### Tarea 5.3: Liquidar Orden de Producción e Ingresar Producto Terminado
1. **Acción inicial:** Al culminar el turno de tejeduría, hacer clic en el botón verde **\`✅ Completar & Enviar a Almacén\`**.
2. **Resultado en pantalla:**
   - La orden pasa a estado verde **\`Terminada\`**.
   - Se muestra la confirmación: \`Lote de 30 rollos ingresado con éxito al Almacén de Producto Terminado.\`
3. **Efecto de Integración:**
   - **[3] Inventario:** Incrementa 30 rollos en existencia de \`PT-TEL-101\`.
   - **[12] Contabilidad:** Genera la **Póliza de Liquidación de Manufactura** (Cargo a Inventario de Producto Terminado, Abono a Producción en Proceso).

---

### [6] MÓDULO DE BUSINESS PARTNERS (Directorio Central Maestro)
- **Ruta de Acceso:** \`/app/businesspartners\` o Pestaña **[6] Partners** en el Workspace (Fase 2: Express).
- **Propósito:** Directorio unificado de Clientes, Proveedores, Fleteros y Prospectos comerciales con información fiscal y comercial centralizada.

#### Tarea 6.1: Registrar Nuevo Socio de Negocios
1. **Acción inicial:** Hacer clic en el botón **\`+ NUEVO SOCIO DE NEGOCIO\`**.
2. **Campos a registrar en el modal:**
   - **Tipo de Socio:** Seleccionar \`Cliente\` (opciones: *Cliente, Proveedor, Fletero, Prospecto*).
   - **Nombre / Razón Social:** Digitar \`Distribuidora Comercial Panamericana S.A.\`.
   - **Identificación Fiscal (NIT / NRC El Salvador):** Digitar \`0614-120592-101-4\`.
   - **Términos de Pago Habituales:** Seleccionar \`Neto 30 días\`.
   - **Contacto Principal:** Digitar \`Lic. Fernando Morales\`.
   - **Correo Electrónico:** Digitar \`fmorales@distribuidorapanamericana.com\`.
   - **Dirección Completa:** Digitar \`Calzada del Federalismo #850, Guadalajara, Jal.\`.
   - **Límite de Crédito ($):** Digitar \`250,000\`.
3. **Acción de confirmación:** Hacer clic en **\`Guardar Socio de Negocio\`**.
4. **Resultado en pantalla:** El socio queda activo en la tabla maestra y se actualizan los contadores superiores de *Clientes Activos*.
5. **Efecto de Integración:** Queda disponible de inmediato en los selectores de **[1] Ventas** y **[8] CxC**.

---

## 🚚 BLOQUE 2: ALMACENES, LOGÍSTICA Y CADENA DE SUMINISTRO

---

### [17] MÓDULO DE WMS (Gestión de Almacenes, Picking & Packing)
- **Ruta de Acceso:** \`/app/wms\` o Pestaña **[17] WMS** en el Workspace.
- **Propósito:** Surtido físico guiado por sucursal, empaque de mercancía y separación estricta de flujos entre **Retiro en Sucursal** (*Mostrador*, *Despacho Mixto* y *Entregar en Rampa de Bodega*) y **Envío a Domicilio** hacia **[7] Logística**.
- **Filtros de Modalidad y Estado:** Permite filtrar tareas por modalidad (**\`Todas\`**, **\`🏭 Rampa de Bodega\`**, **\`📦 Mixto (Caja + Rampa)\`**, **\`🚚 Envío a Domicilio\`**) y por estatus (\`Pendiente\`, \`En Picking\`, \`Empacado\`, \`Listo para Retiro en Bodega\`, \`Entregado en Rampa Bodega\`, \`Listo para Despacho\`), con sincronización automática cada 6 segundos y vía \`BroadcastChannel('nytex_sales_sync')\`.

#### Tarea 17.1: Ejecutar Picking y Empaque de Orden Proveniente de [1] Ventas
1. **Acción inicial:** Ubicar la tarea \`WMS-PK-XXX\` (revisando en la columna *Modalidad & Punto de Entrega Física* si corresponde a \`🏭 Entregar en Rampa de Bodega\`, \`📦 Despacho Mixto\` o \`🚚 Envío a Domicilio\`) y pulsar **\`Ver Ítems\`** si se desea auditar la lista de SKUs.
2. **Secuencia de surtido:** Hacer clic en **\`▶ Iniciar Picking\`** (cambia a \`En Picking\`) y, al concluir la recolección en pasillos/racks, presionar **\`📦 Finalizar Empaque\`** (cambia a \`Empacado\`).

#### Tarea 17.2: Liberar a Logística (Domicilio) o Entregar en Rampa de Bodega / Mostrador
1. **Ruta A — Envío a Domicilio (\`🚚 logistica\`):** Desde \`Empacado\`, hacer clic en **\`🚀 Liberar a Logística (Domicilio)\`**. El estatus pasa a **\`Listo para Despacho\`**, aparece el acceso directo **\`Ver en Logística ➔\`** y se genera automáticamente la guía \`TRK-NYT-XXXX\` (estado \`Programado\`) en **[7] Logística**.
2. **Ruta B — Retiro en Rampa de Bodega (\`🏭 rampa_bodega\` / \`📦 mixto\`) o Mostrador (\`🏪 mostrador\`):** Estas modalidades **nunca generan guía de envío a domicilio**. Desde \`Empacado\`, pulsar **\`🏪 Poner en Rampa Bodega\`** (o **\`🏪 Poner en Mostrador / Sucursal\`**) para pasar la tarea y la orden de Ventas a **\`Listo para Retiro en Bodega\`**; cuando el cliente retira con su *Vale de Retiro*, confirmar con **\`✅ Confirmar Entrega en Rampa\`** (o **\`✅ Confirmar Entrega en Mostrador\`**), cerrando en **\`Entregado en Rampa Bodega\`** / **\`Entregado en Mostrador\`** y actualizando la orden en **[1] Ventas** a **\`Entregado\`**.

---

### [7] MÓDULO DE LOGÍSTICA Y DISTRIBUCIÓN
- **Ruta de Acceso:** \`/app/logistica\` o Pestaña **[7] Logística** en el Workspace.
- **Propósito:** Gestión de unidades de transporte, seguimiento de ruta (tracking) y confirmación de entrega física exclusivamente para órdenes liberadas bajo modalidad **\`🚚 Envío a Domicilio\`** desde **[17] WMS** (nunca recibe pedidos de *Mostrador*, *Despacho Mixto* ni *Rampa de Bodega*). Soporta filtro directo por orden (\`?order=SO-XXXX\`) y sincronización en tiempo real vía \`BroadcastChannel\`.

#### Tarea 7.1: Iniciar Ruta de Tránsito de Mercancía
1. **Acción inicial:** En la tabla de despachos, ubicar la guía \`TRK-NYT-XXXX\` en estatus \`Programado\` (o abrir **\`Carta Porte\`** para verificar destinatario, chofer y placas).
2. **Acción en pantalla:** Hacer clic en el botón **\`🚛 Iniciar Ruta de Tránsito\`**.
3. **Resultado en pantalla:** El estado avanza a **\`En Tránsito\`** (badge amarillo animado) y se activa el seguimiento de ruta.

#### Tarea 7.2: Ingreso a Zona de Reparto y Confirmación de Entrega
1. **Acción inicial:** Al llegar a la ciudad de destino, hacer clic en **\`📍 Entrar en Zona de Reparto\`** (estado: \`En Reparto\`).
2. **Acción de entrega:** Al recibir el acuse firmado del cliente, hacer clic en el botón verde **\`✅ Confirmar Entrega al Cliente\`**.
3. **Resultado en pantalla:** El envío pasa a **\`Entregado\`** registrando hora exacta de entrega.
4. **Efecto de Integración:** Actualiza la orden de venta en **[1] Ventas** a estatus *Entregado* y sincroniza en vivo todas las pestañas abiertas.

---

### [4.1] MÓDULO DE ROP INTELIGENTE (Punto de Reorden & Reabastecimiento Dinámico)
- **Ruta de Acceso:** \`/app/rop\` o Pestaña **[4.1] ROP Inteligente** en el Workspace (Fase 2: Express).
- **Propósito:** Monitoreo matemático continuo del inventario para evitar quiebres de stock mediante la fórmula estandarizada de reorden dinámico.

#### Tarea ROP.1: Configuración de Parámetros de SKU y Cálculo del Umbral
1. **Fórmula de Cálculo Integrada:**
   $$\\text{ROP} = (\\text{Demanda Diaria} \\times \\text{Lead Time del Proveedor}) + \\text{Stock de Seguridad}$$
2. **Parámetros por SKU (Ejemplo real en pantalla):**
   - **SKU:** \`KC-10185\` | *Papel Higiénico Scott RindeMax 12x4*
   - **Proveedor:** \`Kimberly Clark\` (SUP-001)
   - **Demanda Diaria ($d$):** \`45\` cajas/día
   - **Lead Time ($L$):** \`7\` días
   - **Stock de Seguridad ($SS$):** \`120\` cajas
   - **Cálculo ROP:** $(45 \\times 7) + 120 = 435$ cajas.
   - **Stock Actual:** \`280\` cajas (por debajo del ROP ➔ Alerta de Reorden).

#### Tarea ROP.2: Auditoría del Semáforo de Riesgo y Disparo de Requisición
1. **Acción de inspección:** En el panel de control, revisar los tres semáforos de criticidad:
   - **Verde (Óptimo):** Existencias superiores al ROP (ej. \`NES-30114\` con 195 cajas vs ROP 130).
   - **Amarillo (Alerta de Reorden):** Existencias por debajo del ROP (ej. \`KC-10185\` con 280 cajas vs ROP 435).
   - **Rojo (Rotura Crítica):** Existencias por debajo del Stock de Seguridad (ej. \`UN-20412\` con 140 cajas vs ROP 370).
2. **Acción resolutiva:** Sobre el artículo en alerta amarilla o roja, hacer clic en el botón azul **\`⚡ Generar Requisición Sugerida a Compras\`**.
3. **Resultado en pantalla:** Se sugiere el **Lote Económico de Pedido (EOQ: 350 cajas)** y se muestra: \`✓ Requisición REQ-ROP-XXXX transmitida con éxito a Compras.\`
4. **Efecto de Integración:** Aparece inmediatamente una requisición precargada en **[4] Compras** lista para emitir la Orden de Compra (PO) correspondiente.

---

## 💰 BLOQUE 3: NÚCLEO FINANCIERO, TESORERÍA, CONTROLES INTERNOS Y CONTABILIDAD

---

### [8] MÓDULO DE CUENTAS POR COBRAR (CxC & Cartera)
- **Ruta de Acceso:** \`/app/cxc\` o Pestaña **[8] CxC** en el Workspace.
- **Propósito:** Control de cartera de clientes, facturación directa, recepción automática de facturas desde **[1] Ventas** (con cálculo exacto de plazo y fecha de vencimiento según las *Condiciones de Pago* de la orden: \`Contado (0 días)\`, \`Crédito 15 días\` o \`Crédito 30 días\`, sincronizando también facturas existentes) y aplicación de cobranzas bancarias.

#### Tarea 8.1: Emisión Directa de Factura a Crédito
1. **Acción inicial:** Hacer clic en el botón superior derecho **\`+ NUEVA FACTURA DIRECTA\`**.
2. **Campos a registrar en el modal:**
   - **Cliente:** Seleccionar \`BP-002 | Distribución & Suministros Industriales\`.
   - **Días de Crédito:** Digitar \`30\`.
   - **Concepto / Descripción:** Digitar \`Venta de Lote de Producto Terminado Calidad Exportación\`.
   - **Monto Subtotal ($):** Digitar \`18,500.00\`.
   - **IVA Calculado (13%):** Verificar que el sistema calcula automáticamente \`$2,405.00\`.
   - **Total Factura ($):** \`20,905.00\`.
3. **Acción de confirmación:** Hacer clic en **\`Emitir y Contabilizar Factura\`**.
4. **Resultado en pantalla:** La factura aparece en la tabla con folio \`FAC-XXXX\`, estado \`Pendiente\` y saldo insoluto de \`$20,905.00\`.
5. **Efecto de Integración:** Genera en **[12] Contabilidad** la **Póliza de Diario de Provisión de Venta**.

#### Tarea 8.2: Aplicar Pago de Cliente (Cobranza Bancaria)
1. **Acción inicial:** En la tabla de facturas, ubicar la factura emitida y hacer clic en el botón verde **\`💵 Aplicar Cobro\`**.
2. **Campos a registrar en el modal:**
   - **Cuenta de Depósito:** Seleccionar \`Banco Corporativo Principal - Cuenta Operativa USD\`.
   - **Método de Pago:** Seleccionar \`Transferencia Bancaria Electrónica\`.
   - **Monto a Cobrar ($):** Digitar el pago total \`20,905.00\` (o parcial).
   - **Referencia Bancaria:** Digitar \`TRANSF-9928172\`.
3. **Acción de confirmación:** Hacer clic en **\`Confirmar Cobro y Timbrar Recibo\`**.
4. **Resultado en pantalla:** El saldo de la factura pasa a \`$0.00\` y su estatus cambia a badge verde **\`Pagada\`**.
5. **Efecto de Integración:**
   - **[10] Tesorería:** Ingresan \`$20,905.00\` a la cuenta de cheques bancaria.
   - **[12] Contabilidad:** Genera la **Póliza de Ingreso** (Cargo a Bancos, Abono a Clientes CxC).

---

### [9] MÓDULO DE CUENTAS POR PAGAR (CxP & Pasivos)
- **Ruta de Acceso:** \`/app/cxp\` o Pestaña **[9] CxP** en el Workspace.
- **Propósito:** Gestión de obligaciones con proveedores provenientes de Órdenes de Compra validadas en **[3] Bodega** y del **Buzón DTE Compartido ([4] Compras ↔ [12] Contabilidad)**, control de retenciones 3-Way Match (\`En Disputa / Faltante\`) y dispersión bancaria.

#### Tarea 9.1: Auditar Pasivos Automáticos (OC-PO / Buzón DTE) y Registrar Factura Directa
1. **Pasivos Automáticos:** Toda Orden de Compra confirmada físicamente en **[3] Bodega** (por el monto real recibido) y toda factura ingresada por el **Buzón DTE** aparece automáticamente en esta tabla (sincronizada en tiempo real) con validación anti-duplicidad:
   - Si la OC es a **Crédito**, nace en estado \`Al Corriente\` con vencimiento automático según los días elegidos.
   - Si la OC es al **Contado**, nace en estado \`Por Vencer\` con etiqueta **\`Contado (Pago Inmediato)\`** (\`0 días\`) y **saldo íntegro pendiente** + botón **\`💳 Programar Pago\`** (Bodega nunca marca pagada una OC ni toca bancos sin dispersión real en **[10] Tesorería**).
   - Si en Bodega se detectó faltante en un DTE, aparece en estado **\`En Disputa / Faltante\`** con badge **\`🔒 Retenido: $X.XX\`** (bloqueando pagos en exceso).
2. **Registro manual (gastos directos sin OC):** Hacer clic en **\`+ REGISTRAR FACTURA DE PROVEEDOR\`**, seleccionar proveedor con el buscador predictivo letra a letra, folio fiscal, fecha de vencimiento, monto con impuestos y concepto, y confirmar con **\`Guardar Cuenta por Pagar\`**.

#### Tarea 9.2: Dispersión Bancaria y Liquidación de Pasivo (Respetando Tope 3-Way Match)
1. **Acción inicial:** En la tabla de cuentas por pagar, ubicar la factura pendiente (Crédito o Contado) y presionar el botón rojo **\`💳 Programar Pago\`**.
   - Si la factura tiene estatus \`En Disputa / Faltante\`, el modal pre-llena automáticamente el **Máximo liberable sin pagar faltante** (\`Saldo − Retenido\`) y el servidor bloquea cualquier pago superior.
2. **Campos a registrar:**
   - **Cuenta Bancaria Origen:** Seleccionar \`Banco Corporativo Principal - Cuenta Operativa USD\`.
   - **Método de Dispersión:** Seleccionar \`Transferencia Bancaria Electrónica\`.
   - **Monto a Liquidar ($):** Verificar el saldo disponible o máximo liberable.
   - **Folio de Autorización / Referencia:** Digitar \`TRANS-PAGO-00412\`.
3. **Acción de confirmación:** Hacer clic en **\`Ejecutar Dispersión Bancaria\`**.
4. **Resultado en pantalla:** El pasivo queda saldado con estatus verde **\`Pagada\`** (o amortizado si fue pago parcial seguro).
5. **Efecto de Integración:**
   - **[10] Tesorería:** Resta el monto liquidado de la cuenta bancaria vinculada (\`1101-*\`).
   - **[12] Contabilidad:** Genera la **Póliza de Egresos** (Cargo a la misma Subcuenta Auxiliar Proveedor \`2101-01-XX\` usada en la provisión, Abono a Bancos \`1101-*\`).

---

### [10] MÓDULO DE TESORERÍA, CONTROLES INTERNOS Y DIRECCIÓN DE FINANZAS
- **Ruta de Acceso:** \`/app/tesoreria\` o Pestaña **[10] Tesorería** en el Workspace.
- **Propósito:** Administración de liquidez, salvaguarda de efectivo físico, controles de cierre operativo diario, conciliaciones bancarias automatizadas y políticas de gobernanza financiera.
- **Estructura de la Pantalla:** Cuenta con 4 pestañas de control operativo y un área directiva de gobernanza:
  1. *Cuentas Bancarias / Tesorería Principal*
  2. *Cajas y Fondos Fijos (Control Interno & Arqueos)*
  3. *Cierres de Operación Diaria (Gobernanza Administrativa)*
  4. *Conciliación Bancaria Automática*

#### Tarea 10.1: Registrar Movimiento Bancario Manual (Ingresos / Egresos / Traspasos)
1. **Acción inicial:** En la pestaña *Cuentas Bancarias*, hacer clic en el botón superior derecho **\`+ REGISTRAR MOVIMIENTO BANCARIO\`**.
2. **Campos a registrar en el modal:**
   - **Institución Bancaria:** Seleccionar \`Banco Corporativo Principal - Cuenta Operativa USD\` (o \`Banorte Operativa\`).
   - **Tipo de Movimiento:** Seleccionar \`Ingreso\` o \`Egreso\`.
   - **Categoría:** Seleccionar \`Inversión de Capital\` (opciones: *Operación Comercial, Anticipo de Cliente, Pago a Proveedores, Gastos Administrativos, Traspaso entre Cuentas*).
   - **Monto ($):** Digitar \`50,000.00\`.
   - **Concepto:** Digitar \`Aportación de Capital de Trabajo para Expansión Operativa\`.
   - **Referencia Bancaria:** Digitar \`DEP-CAP-88192\`.
3. **Acción de confirmación:** Hacer clic en **\`Guardar y Aplicar en Bancos\`**.
4. **Resultado en pantalla:**
   - El saldo disponible de la cuenta se incrementa inmediatamente en \`$50,000.00\`.
   - El KPI de *Flujo de Efectivo Neto* se actualiza.
5. **Efecto de Integración:** Genera en **[12] Contabilidad** la **Póliza de Ingreso** cuadrada al 100%.

#### Tarea 10.2: Cierre y Arqueo Físico de Caja General
1. **Acción inicial:** Cambiar a la pestaña **\`Cajas y Fondos Fijos\`**. Ubicar la tarjeta de \`Caja General Planta Principal\` y hacer clic en el botón **\`🔍 Ejecutar Arqueo Físico\`**.
2. **Campos a capturar en el modal de arqueo:**
   - **Efectivo Físico Contado ($):** Digitar el monto recontado en billetes y monedas (ej. \`1,250.00\`).
   - **Total de Comprobantes / Vales ($):** Digitar la suma de recibos y facturas en caja (ej. \`450.00\`).
   - **Observaciones de Auditoría:** Digitar \`Arqueo de corte de turno vespertino. Valores cuadrados.\`.
3. **Cálculo automático del sistema:**
   - Saldo Teórico en Libros: \`$1,700.00\`.
   - Total Físico Justificado: \`$1,250.00 + $450.00 = $1,700.00\`.
   - Diferencia: \`$0.00\` (Badge verde: *Arqueo Conforme / Sin Descuadre*).
4. **Acción de confirmación:** Hacer clic en **\`Cerrar Caja y Firmar Acta de Arqueo\`**.
5. **Resultado en pantalla:** Se emite el acta de arqueo foliada con sello criptográfico digital y se registra en la bitácora histórica de auditoría.

#### Tarea 10.3: Control y Reposición de Caja Chica (Fondo Fijo)
1. **Acción inicial:** En la misma pestaña de *Cajas y Fondos Fijos*, ubicar la tarjeta de \`Caja Chica Administrativa (Fondo Fijo: $500.00 USD)\`.
2. **Acción en pantalla:** Al detectar que el saldo disponible está bajo (ej. saldo de \`$120.00\` con gastos comprobados de \`$380.00\`), presionar el botón azul **\`⚡ Solicitar Reposición de Fondo\`**.
3. **Confirmación en modal:**
   - Se muestra el desglose de comprobantes de gastos menores a reintegrar (\`$380.00 USD\`).
   - Banco emisor del cheque o transferencia de reembolso: \`BBVA Bancomer\`.
4. **Acción de confirmación:** Presionar **\`Aprobar y Emitir Reposición\`**.
5. **Resultado en pantalla:**
   - El saldo de la Caja Chica se restablece a su techo formal de \`$500.00 USD\`.
   - Muestra alerta: \`✓ Reposición completada por $380.00 USD. Póliza contable POL-EGR-XXXX generada.\`
6. **Efecto de Integración:**
   - **[10] Tesorería:** Descuenta \`$380.00\` de la cuenta bancaria BBVA.
   - **[12] Contabilidad:** Genera la **Póliza de Egresos** afectando las subcuentas de gastos administrativos y acreditamiento de IVA.

#### Tarea 10.4: Cierre Diario de Cobros (Liquidación de Cartera CxC)
1. **Acción inicial:** Cambiar a la pestaña **\`Cierres de Operación Diaria\`**.
2. **Disparador:** En la tarjeta de *Cierre Diario de Cobros (CxC)*, hacer clic en el botón azul **\`🔒 Ejecutar Cierre de Cobros\`**.
3. **Campos en el modal:**
   - **Título del Cierre:** \`Corte Diario de Cobranza - [Fecha Actual]\`.
   - **Monto Total Recaudado:** Verificar el importe acumulado del día (ej. \`$24,500.00 USD\`).
   - **Notas del Supervisor:** Digitar \`Cobranza recibida vía transferencias bancarias electrónicas y depósitos verificados.\`.
4. **Acción de confirmación:** Hacer clic en **\`Aplicar Cierre Definitivo\`**.
5. **Resultado en pantalla:**
   - Se bloquea la edición de cobranzas con fecha del día cerrado.
   - Se genera el registro de cierre con estatus **\`CERRADO / SELLADO\`** y hash de verificación.
6. **Efecto de Integración:** Notifica a Contabilidad y Dirección Financiera el corte formal de ingresos líquidos.

#### Tarea 10.5: Cierre Diario de Pagos (Dispersión y Control CxP)
1. **Acción inicial:** En la pestaña **\`Cierres de Operación Diaria\`**, en la tarjeta de *Cierre Diario de Pagos (CxP)*, hacer clic en **\`🔒 Ejecutar Cierre de Pagos\`**.
2. **Campos en el modal:**
   - **Título del Cierre:** \`Corte Diario de Dispersión a Proveedores y Pasivos\`.
   - **Monto Total Dispersado:** Verificar total liquidado (ej. \`$18,920.00 USD\`).
   - **Notas:** Digitar \`Transferencias de pago a proveedores de materia prima y servicios autorizadas según calendario semanal.\`.
3. **Acción de confirmación:** Hacer clic en **\`Aplicar Cierre Definitivo\`**.
4. **Resultado en pantalla:** El lote de transferencias del día queda archivado y sellado, garantizando que no se puedan emitir pagos retroactivos sin previa autorización gerencial.

#### Tarea 10.6: Cierre de Compras Diarias (Validación Recepciones vs Facturas)
1. **Acción inicial:** En la tarjeta de *Cierre de Compras Diarias*, presionar el botón **\`🔒 Ejecutar Cierre de Compras\`**.
2. **Campos en el modal:**
   - **Título del Cierre:** \`Corte Diario de Recepción y Facturación de Compras\`.
   - **Monto Comprometido:** Verificar volumen diario de compras (ej. \`$32,400.00 USD\`).
   - **Notas:** Digitar \`Validación 3-Way Match completada: Órdenes de compra aprobadas coinciden con entradas físicas a almacén y facturas electrónicas de proveedores.\`.
3. **Acción de confirmación:** Hacer clic en **\`Aplicar Cierre Definitivo\`**.
4. **Resultado en pantalla:** Se cierra el período diario de compras, impidiendo la alteración de precios de compra o inventarios recepcionados durante esa jornada.

#### Tarea 10.7: Conciliación Bancaria Automática y Sello Criptográfico
1. **Acción inicial:** Cambiar a la pestaña **\`Conciliación Bancaria Automática\`**.
2. **Parámetros de consulta:**
   - **Cuenta Bancaria:** Seleccionar \`Banco Corporativo Principal - Cuenta Operativa USD (BCO-BBVA-01)\`.
   - **Período:** Seleccionar \`2026-10\` (Octubre 2026).
3. **Mecanismo de conciliación interactivo:**
   - En la tabla de partidas conciliatorias, revisar las filas que cruzan los movimientos del **Libro Mayor de Bancos (ERP)** contra el **Extracto Bancario Oficial**.
   - Hacer clic en el botón de punteo o switch de conciliación de las partidas pendientes (ej. comisiones bancarias, depósitos en tránsito).
   - Verificar cómo la **Diferencia No Conciliada** se reduce dinámicamente hasta llegar a \`$0.00 USD\`.
4. **Acción de confirmación:** Hacer clic en el botón verde superior **\`✓ Cerrar Conciliación Formal del Período\`**.
5. **Resultado en pantalla:**
   - Aparece la alerta: \`✓ Conciliación bancaria cerrada con éxito. Sello criptográfico SHA-256: 7f8a9b1c2d3e4f5a6b7c8d...\`.
   - Se genera el reporte oficial de conciliación en formato imprimible con valor probatorio para auditorías externas e internas.

#### Tarea 10.8: Gobernanza Financiera y Matriz de Autorizaciones
1. **Acción de consulta:** En el encabezado del módulo, revisar los umbrales de autorización y firmas electrónicas configuradas:
   - **Nivel Operativo:** Pagos y transferencias hasta \`$5,000 USD\` (Aprobación por Jefe de Tesorería).
   - **Nivel Gerencial:** Pagos entre \`$5,001 USD\` y \`$25,000 USD\` (Requiere firma mancomunada de Gerente Administrativo).
   - **Nivel Dirección General:** Egresos superiores a \`$25,000 USD\` (Requiere doble token y autorización del Director de Finanzas o CEO).
2. **Efecto de Integración:** Todo movimiento que exceda el límite operativo activa de forma inmediata un workflow jerárquico en **[15] Synex Process Suite**.

---

### [27] MÓDULO DE ADMINISTRACIÓN & SERVICIOS GENERALES
- **Ruta de Acceso:** \`/app/administracion\` o Pestaña **[27] Administración & Serv.** en el Workspace (Fase 2: Express).
- **Propósito:** Gestión del orden administrativo interno con segregación activa respecto a Finanzas: contratos y vencimientos, solicitudes internas y mantenimiento, resguardos de activos, flota vehicular, bóveda documental y presupuesto operativo.
- **Pestañas Principales:** *Contratos, Licencias & Vencimientos*, *Solicitudes Internas & Mantenimiento*, *Resguardos de Activos & Flota*, y *Bóveda Documental & Presupuesto*.

#### Tarea 27.1: Registrar Contrato / Servicio Recurrente y Enviar Obligación a CxP
1. **Acción inicial:** Hacer clic en el botón superior **\`+ Nuevo Contrato\`**.
2. **Campos a registrar:** Proveedor, tipo de servicio/licencia, monto periódico, fecha de inicio/vencimiento y responsable de área.
3. **Acción de confirmación:** Guardar el contrato y, cuando corresponda un pago programado, enviar la obligación hacia **[9] CxP**.
4. **Efecto de Integración:** Genera la obligación controlada en **[9] CxP** y permite monitorear su estatus de pago contra **[10] Tesorería** sin exponer saldos bancarios ni pólizas contables.

#### Tarea 27.2: Gestionar Solicitud Interna y Emitir Resguardo de Activo
1. **Solicitud interna:** Hacer clic en **\`+ Nueva Solicitud\`**, capturar departamento solicitante, prioridad (SLA automático) y detalle de requerimiento, y dar seguimiento en el hilo de gestión con Jefatura / Gerencia General.
2. **Resguardo de activo:** Hacer clic en **\`+ Resguardo Activo\`**, seleccionar activo (vinculado a **[11] Activos Fijos**), colaborador responsable (vinculado a **[13] RRHH**), número de serie y condición física, y confirmar el acta de resguardo.

---

### [11] MÓDULO DE ACTIVOS FIJOS Y DEPRECIACIONES
- **Ruta de Acceso:** \`/app/activosfijos\` o Pestaña **[11] Activos Fijos** en el Workspace (Fase 2: Express).
- **Propósito:** Padrón de bienes de capital, maquinaria industrial y corrida de depreciación según normas internacionales IFRS / NIC 16.

#### Tarea 11.1: Registrar Nuevo Activo de Planta
1. **Acción inicial:** Hacer clic en el botón **\`+ ALTA DE ACTIVO FIJO\`**.
2. **Campos a registrar en el modal:**
   - **Nombre / Descripción del Activo:** Digitar \`Centro de Maquinado y Ensamble Industrial CNC-500\`.
   - **Categoría:** Seleccionar \`Maquinaria & Equipo Fabril\` (opciones: *Equipo de Transporte, Mobiliario de Oficina, Equipo de Cómputo*).
   - **Costo de Adquisición ($):** Digitar \`385,000.00\`.
   - **Vida Útil Estimada:** Digitar \`10\` (años).
   - **Centro de Costos / Ubicación:** Seleccionar \`Planta 1 - Tejeduría\`.
3. **Acción de confirmación:** Hacer clic en **\`Guardar Activo Fijo\`**.
4. **Resultado en pantalla:** El activo se incorpora a la lista con código \`AF-XXXX\`, valor en libros inicial de \`$385,000.00\` y depreciación acumulada de \`$0.00\`.

#### Tarea 11.2: Ejecutar Depreciación Mensual Automática
1. **Acción inicial:** En la cabecera superior, hacer clic en el botón morado **\`⚡ EJECUTAR DEPRECIACIÓN MENSUAL\`**.
2. **Resultado en pantalla:**
   - Se muestra la alerta: \`✓ Depreciación mensual ejecutada exitosamente para todos los activos del padrón.\`
   - La depreciación acumulada se incrementa proporcionalmente en cada renglón y el *Valor Residual en Libros* se actualiza.
3. **Efecto de Integración:** Genera automáticamente en **[12] Contabilidad** la **Póliza de Diario de Depreciación** (Cargo a Gasto de Operación por Depreciación, Abono a Depreciación Acumulada de Maquinaria).

---

### [12] MÓDULO DE CONTABILIDAD CENTRAL & PÓLIZAS AUTOMÁTICAS
- **Ruta de Acceso:** \`/app/contabilidad\` o Pestaña **[12] Contabilidad** en el Workspace.
- **Propósito:** Libro Diario, Libro Mayor, consulta de partida doble y Balanza de Comprobación fiscal.

#### Tarea 12.1: Auditoría y Filtrado de Pólizas Contables
1. **Acción inicial:** En la pestaña principal **Pólizas**, hacer clic en los filtros:
   - \`Todas\`: Muestra todas las pólizas del ejercicio.
   - \`Ingreso\`: Pólizas originadas por cobros y depósitos en Tesorería.
   - \`Egreso\`: Pólizas de pagos a proveedores y dispersión de nómina.
   - \`Diario\`: Pólizas de facturación, depreciaciones y ajustes de almacén.
2. **Consulta de detalle de partida doble:**
   - Hacer clic en el botón **\`Ver Asiento\`** de cualquier póliza.
   - El modal despliega las cuentas de catálogo (ej. *1100 Bancos, 1120 Clientes, 2100 Proveedores, 4100 Ventas, 5100 Costo*), verificando que la suma de la columna **Debe** sea exactamente igual a la columna **Haber**.

#### Tarea 12.2: Consulta de la Balanza de Comprobación Cuadrada
1. **Acción inicial:** Cambiar a la pestaña **\`Balanza de Comprobación\`**.
2. **Verificación operativa:**
   - Revisar los saldos iniciales, movimientos acumulados y saldos finales de cada cuenta.
   - Constatar al final de la tabla la leyenda verde: \`✓ Balanza Cuadrada al 100% (Activo = Pasivo + Capital)\`.

#### Tarea 12.3: Operar el Buzón Fiscal Automático DTE (Compartido con [4] Compras) y Control 1104-09
1. **Acción inicial:** Cambiar a la pestaña **\`📥 Buzón DTE Automático (Correo IMAP)\`** (100% sincronizada en tiempo real con el **Buzón DTE Correo (Proveedores)** de **[4] Compras**).
2. **Configuración, Sincronización y Carga:**
   - Pulsar **\`⚙️ Configurar Correo Receptor\`** para conectar el correo corporativo IMAP (Gmail, Outlook, Yahoo o servidor propio) y probar la conexión.
   - Pulsar **\`🔄 Sincronizar Correo IMAP\`** (muestra **notificación flotante toast** en la esquina inferior derecha con el resumen de correos revisados, contabilizados, en cuarentena y duplicados) o **\`📤 Subir JSON / PDF DTE\`** para carga directa múltiple.
3. **Controles Fiscales y Contables Garantizados:**
   - **Trazabilidad de Origen:** Cada factura indica si ingresó desde **\`📍 Contabilidad [12]\`** o desde **\`📍 Compras [4]\`**.
   - **Anti-Duplicidad Estricta (HTTP 409):** Impide duplicar asientos o pasivos revisando UUID (\`codigoGeneracion\`), \`numeroControl\`, CxP, Libro Diario, doble aprobación en Cuarentena y cruce con Órdenes de Compra (\`PO-XXXX\`) ya recibidas en Bodega.
   - **Cuenta Puente \`1104-09\` (3-Way Match):** Si **[3] Bodega** reporta faltante físico en un DTE, Contabilidad reclasifica automáticamente el costo neto faltante (\`DEBE 1104-09 / HABER 1105-xx\`) cuadrando al centavo el Inventario vs. Kardex sin alterar la declaración mensual **F-07**.

---

## 👥 BLOQUE 4: TALENTO HUMANO Y NÓMINA

---

### [13] MÓDULO DE RECURSOS HUMANOS (RRHH)
- **Ruta de Acceso:** \`/app/rrhh\` o Pestaña **[13] RRHH** en el Workspace.
- **Propósito:** Padrón de colaboradores, expedientes laborales y captura de incidencias periódicas.

#### Tarea 13.1: Registrar Nuevo Colaborador
1. **Acción inicial:** En la pestaña *Directorio*, hacer clic en el botón **\`+ Registrar Colaborador\`**.
2. **Campos a registrar en el modal:**
   - **Nombre Completo:** Digitar \`Carlos Alberto Ramos Solís\`.
   - **Departamento:** Seleccionar \`Producción Fabril\` (opciones: *Control de Calidad, Almacén & Logística, Ventas & Marketing, Finanzas & Administración*).
   - **Puesto / Cargo:** Digitar \`Operador Maestro de Centro de Producción CNC\`.
   - **NIT / DUI:** Digitar \`0614-150388-102-1\`.
   - **Registro Laboral (Seguridad Social / ISSS):** Digitar \`450888912\`.
   - **Salario Diario ($):** Digitar \`650.00\`.
   - **Banco para Dispersión:** Seleccionar \`Banco Agrícola\` o \`Banco Cuscatlán\`.
   - **No. Cuenta / Transfer365:** Digitar \`072910001234567890\`.
3. **Acción de confirmación:** Hacer clic en **\`Guardar Colaborador\`**.
4. **Resultado en pantalla:** El colaborador se agrega con código \`EMP-XXXX\` en estado activo.

#### Tarea 13.2: Capturar Incidencia Laboral (Horas Extra o Bonos)
1. **Acción inicial:** Cambiar a la pestaña *Incidencias* y hacer clic en **\`+ Capturar Incidencia\`**.
2. **Campos a registrar:**
   - **Colaborador:** Seleccionar a \`Carlos Alberto Ramos Solís\`.
   - **Tipo de Incidencia:** Seleccionar \`Horas Extra Dobles\` (opciones: *Horas Extra Triples, Bono de Productividad, Falta Injustificada, Incapacidad Médica / Laboral*).
   - **Horas / Cantidad:** Digitar \`4\`.
   - **Fecha de Aplicación:** Seleccionar fecha del turno.
3. **Acción de confirmación:** Hacer clic en **\`Aplicar a Nómina\`**.
4. **Resultado en pantalla:** La incidencia queda indexada para acumularse en el próximo cálculo de nómina.

---

### [14] MÓDULO DE NÓMINA & FISCAL
- **Ruta de Acceso:** \`/app/nomina\` o Pestaña **[14] Nómina** en el Workspace.
- **Propósito:** Pre-nómina, retenciones fiscales de ley (Impuesto a la Renta, Seguridad Social y Fondos), cálculo de percepciones y dispersión bancaria.

#### Tarea 14.1: Calcular Corrida Periódica de Nómina
1. **Acción inicial:** Hacer clic en el botón morado **\`⚡ Calcular Nómina del Período\`**.
2. **Parámetros:** Seleccionar período \`Quincena 1 - Octubre 2026\`.
3. **Resultado en pantalla:**
   - El sistema calcula percepciones brutas, horas extras registradas, retenciones de ley y aportes de seguridad social y sueldos netos a pagar.
   - La tabla muestra el estatus amarillo **\`Calculada / En Revisión\`**.

#### Tarea 14.2: Dispersión Bancaria y Timbrado Fiscal de Recibos
1. **Acción inicial:** Una vez validada la nómina por el Gerente de RRHH, presionar el botón verde **\`🏦 Dispersar Nómina y Certificar Recibos\`**.
2. **Resultado en pantalla:**
   - Los recibos se marcan con badge verde **\`Dispersada & Timbrada\`**.
   - Se muestra la alerta: \`Dispersión completada exitosamente vía layout bancario BBVA y recibos timbrados ante la autoridad tributaria.\`
3. **Efecto de Integración Automatizada:**
   - **[10] Tesorería:** Descuenta de bancos el monto neto pagado a los colaboradores.
   - **[12] Contabilidad:** Genera la **Póliza de Nómina** (Cargo a Gasto de Sueldos y Salarios, Abono a Retenciones por Pagar y Abono a Bancos).

---

## 🔄 BLOQUE 5: PROCESOS, MINERÍA Y GOBERNANZA

---

### [15] SYNEX PROCESS SUITE (Modelador BPMN & Workflows)
- **Ruta de Acceso:** \`/app/processsuite\` o Pestaña **[15] Process Suite** en el Workspace.
- **Propósito:** Diseñar flujos de trabajo, modelado BPMN 2.0 interactivo y autorización jerárquica de tareas.

#### Tarea 15.1: Modelar Flujo en Diseñador Visual BPMN 2.0 Interactivo
1. **Acción inicial:** Hacer clic en la pestaña **\`Diseñador Visual BPMN 2.0\`**.
2. **Interacción con el Canvas:**
   - Utilizar la paleta izquierda de herramientas BPMN para arrastrar o agregar elementos:
     - **Evento de Inicio (Start Event):** Disparo de la solicitud o evento operativo.
     - **Tareas de Usuario y de Servicio (Tasks):** Etapas de revisión, cálculo o ejecución técnica.
     - **Compuertas Exclusivas y Paralelas (Gateways):** Bifurcación por montos, tipos de cliente o validaciones de crédito.
     - **Evento de Fin (End Event):** Culminación y archivo del flujo.
   - Seleccionar un nodo en pantalla y consultar el panel de propiedades para parametrizar el rol ejecutor, SLA en horas y condiciones de aprobación.
3. **Acción de confirmación:** Hacer clic en **\`Guardar y Publicar Diagrama BPMN\`**.
4. **Resultado en pantalla:** El nuevo flujo queda activo y listo para gobernar las transacciones del ERP.

#### Tarea 15.2: Lanzar Nueva Instancia de Flujo de Aprobación
1. **Acción inicial:** Hacer clic en la pestaña **\`Lanzar Flujo / Instancia\`**.
2. **Campos a registrar:**
   - **Proceso:** Seleccionar \`WF-COM-01 | Aprobación de Órdenes de Compra Mayores\`.
   - **Título de la Tarea:** Digitar \`Autorización de Compra de Materias Primas Lote Especial\`.
   - **Documento de Referencia:** Digitar \`PO-2026-088\`.
   - **Solicitante:** Digitar \`Ing. Juan Pérez (Compras)\`.
   - **Rol Aprobador Asignado:** Seleccionar \`Director de Finanzas\` (opciones: *Gerente de Planta, Director General, Jefe de Almacén*).
   - **Prioridad:** Seleccionar \`Alta\`.
   - **Monto Involucrado ($):** Digitar \`65,000.00\`.
   - **Fecha Límite:** Seleccionar fecha y hora límite.
3. **Acción de confirmación:** Hacer clic en **\`Iniciar Instancia de Proceso\`**.
4. **Resultado en pantalla:** Se notifica: \`Instancia de workflow lanzada exitosamente a la bandeja de aprobación.\`

#### Tarea 15.3: Resolver Tarea Pendiente en la Bandeja de Aprobaciones
1. **Acción inicial:** Hacer clic en la pestaña **\`Bandeja de Aprobaciones (Inbox)\`**.
2. **Acción resolutiva:** En la tarjeta de la tarea pendiente, hacer clic en:
   - Botón verde **\`Aprobar (Visto Bueno)\`** para autorizar el avance.
   - Botón rojo **\`Rechazar\`** para cancelar con observaciones.
   - Botón gris **\`Solicitar Aclaración\`** para devolver al solicitante.
3. **Resultado en pantalla:** La tarea se retira de la bandeja y el contador de *Tareas Pendientes* se reduce.

---

### [16] PROCESS MINING (Minería de Procesos & Conformidad)
- **Ruta de Acceso:** \`/app/processmining\` o Pestaña **[16] Process Mining** en el Workspace.
- **Propósito:** Descubrimiento de procesos reales a partir de los event logs del ERP y detección de cuellos de botella.

#### Tarea 16.1: Simular Descubrimiento de Nuevo Caso en Vivo
1. **Acción inicial:** En la cabecera del módulo, hacer clic en el botón verde **\`⚡ Descubrir Nuevo Caso en Vivo\`**.
2. **Resultado en pantalla:**
   - El sistema analiza los logs cronológicos de Ventas, WMS y Cobranza.
   - Aparece la confirmación: \`✓ Nuevo caso minado e indexado en el grafo DFG.\`
   - Se actualizan los KPIs de *Casos Analizados*, *Tiempo Ciclo Promedio* y *Tasa de Conformidad*.
3. **Auditoría visual:**
   - En el grafo de procesos, revisar el nodo rojo que resalta el cuello de botella identificado (ej. *Demora promedio de 4.2 horas en Aprobación de Crédito*).
   - En la tabla de casos recientes, revisar los desvíos respecto a la norma corporativa BPMN.

---

### [26] CONFIGURACIÓN DEL SISTEMA, LOCALIZACIÓN FISCAL MULTI-PAÍS & AUDITORÍA INMUTABLE
- **Ruta de Acceso:** \`/app/configuracion\` o Pestaña **[26] Configuración** en el Workspace.
- **Propósito:** Parámetros de la empresa, autoridad tributaria: Ministerio de Hacienda / Dirección General de Impuestos Internos (MH / DGII), sistema de facturación electrónica DTE (Documentos Tributarios Electrónicos), moneda de curso legal (USD), tasa IVA 13% y bitácora de auditoría inmutable con sellos criptográficos.

#### Tarea 26.1: Configurar Localización Fiscal y Cambiaria Regional
1. **Acción inicial:** En la pestaña **Localización Fiscal & Divisas**:
   - **País de Operación:** Seleccionar \`🇸🇻 El Salvador\`.
   - El sistema carga automáticamente el driver oficial de facturación electrónica \`DTE (Documentos Tributarios Electrónicos)\` del Ministerio de Hacienda / Dirección General de Impuestos Internos (MH / DGII) y la tasa legal del 13% de IVA.
   - **Razón Social:** \`NyTEX Corporation Global S.A.\`
   - **Identificación Fiscal:** Digitar \`NIT: 0614-180612-102-4\` • \`NRC: 298412-3\`.
   - **Autoridad Tributaria:** \`Ministerio de Hacienda / Dirección General de Impuestos Internos (MH / DGII)\`.
   - **Régimen Fiscal:** \`Régimen General / Mediano Contribuyente\`
   - **Tipo de Cambio:** Moneda de curso legal USD ($) con tasa de cambio 1.00.
   - **Parámetros Operativos — Facturación en Negativo:** Casilla persistente **\`⚠️ Permitir Facturar SKUs en Negativo (Sin Existencias)\`** (desactivada por defecto); al activarse y guardar, habilita globalmente la venta sin stock previo sincronizada al instante con **[1] Ventas** y el Monitor de Regularización en **[3] Inventario**.
2. **Acción de confirmación:** Hacer clic en el botón negro **\`Guardar y Auditar Cambios\`**.
3. **Resultado en pantalla:** Aparece el mensaje de confirmación: \`✓ Parámetros de [País] y configuración fiscal actualizados con éxito. Evento auditado en bitácora inmutable.\`

#### Tarea 26.2: Consultar la Bitácora Inmutable de Auditoría (Audit Trail)
1. **Acción inicial:** Hacer clic en la pestaña **Bitácora Inmutable de Auditoría**.
2. **Verificación operativa y blindaje tributario:**
   - Constatar que la operación anterior quedó sellada en el primer renglón con timestamp ISO, severidad, módulo, usuario e IP de origen.
   - Estos registros son inmutables (no pueden borrarse ni sobreescribirse), brindando blindaje corporativo y trazabilidad ante auditorías fiscales de cualquier ministerio de hacienda de la región.

---

## 📊 BLOQUE 6: INTELIGENCIA DE NEGOCIOS, ANALÍTICA Y MODELOS PREDICTIVOS

---

### [18] BI Y REPORTES FINANCIEROS (IFRS / NIIF)
- **Ruta de Acceso:** \`/app/biyreportes\` o Pestaña **[18] BI y Reportes IFRS** en el Workspace (Fase 4: Enterprise).
- **Propósito:** Emisión ejecutiva de los 4 estados financieros básicos reglamentarios bajo normas internacionales IFRS / NIIF.

#### Tarea 18.1: Generar Estado de Resultados y Balance General
1. **Acción inicial:** Seleccionar el reporte deseado en los botones superiores:
   - **Estado de Resultados Integral (P&L):** Muestra Ingresos Netos, Costo de Ventas, Margen Bruto, Gastos Operativos y Utilidad Neta del Ejercicio.
   - **Estado de Situación Financiera (Balance General):** Desglosa Activo Circulante/Fijo, Pasivo a Corto/Largo Plazo y Capital Contable.
   - **Estado de Flujo de Efectivo:** Muestra entradas y salidas clasificadas en actividades de Operación, Inversión y Financiamiento.
2. **Acción de exportación:** Hacer clic en el botón **\`📥 Descargar PDF Auditado\`** o **\`📊 Exportar a Excel\`**.

---

### [19] DASHBOARDS EJECUTIVOS EN TIEMPO REAL
- **Ruta de Acceso:** \`/app/dashboards\` o Pestaña **[19] Dashboards** en el Workspace.
- **Propósito:** Cuadro de Mando Integral (KPI Cockpit) con métricas de ventas, rentabilidad, rotación de inventarios y utilización de planta.

#### Tarea 19.1: Análisis de Indicadores Clave de Desempeño (KPIs)
1. **Acción inicial:** En el selector de rango temporal, elegir \`Mes Actual\` o \`Último Trimestre\`.
2. **Revisión de cuadrantes:**
   - **Card de Ventas Totales:** Comparativa de ventas reales vs presupuesto comercial.
   - **Card de Eficiencia OEE de Planta:** Porcentaje de disponibilidad, rendimiento y calidad de los maquinaria y líneas de producción.
   - **Card de Días de Cartera (DSO):** Plazo promedio de cobro a clientes.
   - **Card de Rotación de Inventarios:** Días de permanencia de materias primas y producto terminado en almacén.

---

### [20] BI CUBO MULTIDIMENSIONAL (OLAP HyperCube)
- **Ruta de Acceso:** \`/app/bi\` o Pestaña **[20] BI Cubo OLAP** en el Workspace.
- **Propósito:** Análisis multidimensional (OLAP Slice & Dice / Drill-Down) para cruzar métricas contra múltiples jerarquías de datos.

#### Tarea 20.1: Ejecutar Navegación Slice & Dice en Cubo de Ventas
1. **Acción inicial:** En el selector de dimensiones, arrastrar o marcar:
   - **Eje Filas:** \`Familia de Productos\` (Gabardinas, Mezclillas, Popelinas).
   - **Eje Columnas:** \`Región Geográfica\` (Norte, Centro, Occidente, Exportación).
   - **Métrica / Valor:** \`Margen de Contribución Bruto ($)\`.
2. **Acción Drill-Down:** Hacer doble clic en la celda de *Gabardinas - Región Norte* para abrir el desglose individual por cliente y vendedor.
3. **Resultado en pantalla:** La matriz se recalcula al instante mostrando subcuentas y totales consolidados.

---

### [21] BIG DATA & TELEMETRÍA IOT INDUSTRIAL
- **Ruta de Acceso:** \`/app/bigdata\` o Pestaña **[21] Big Data** en el Workspace.
- **Propósito:** Ingestión de señales de sensores industriales en tiempo real instalados en maquinaria industrial y líneas de producción.

#### Tarea 21.1: Monitor de Telemetría IoT en Vivo
1. **Acción inicial:** En el monitor de telemetría, seleccionar la máquina \`Línea de Producción Industrial #3\`.
2. **Lectura de parámetros en pantalla:**
   - **Velocidad de RPM:** \`28.4 RPM\` (Rango operativo normal: 25 - 30 RPM).
   - **Temperatura de Rodamientos:** \`48.2 °C\` (Umbral de alarma: > 65 °C).
   - **Tensión / Calibración:** \`14.2 cN\` (Sensor de tolerancia operativa).
   - **Unidades Producidas en el Turno:** \`1,420 uds\`.
3. **Simulación de Alerta Preventiva:** Si un sensor detecta micro-paradas o vibración anómala, el sistema emite una orden de servicio a Mantenimiento.

---

### [22] MINERÍA DE DATOS & MACHINE LEARNING
- **Ruta de Acceso:** \`/app/mineriadatos\` o Pestaña **[22] Minería K-Means** en el Workspace.
- **Propósito:** Algoritmos de clustering (K-Means), reglas de asociación (Market Basket Analysis) y detección de anomalías en consumo.

#### Tarea 22.1: Ejecutar Segmentación de Clientes con K-Means
1. **Acción inicial:** En la pestaña *Clustering*, hacer clic en **\`⚡ Entrenar Modelo de Segmentación K-Means\`**.
2. **Resultado en pantalla:**
   - El algoritmo clasifica a la cartera en 3 clusters visuales:
     - **Cluster 1 (Diamante):** Clientes de alto volumen y pago inmediato a 15 días.
     - **Cluster 2 (Frecuentes / Volumen Medio):** Clientes con pedidos recurrentes y crédito a 30 días.
     - **Cluster 3 (Riesgo / Compras Esporádicas):** Clientes con mora habitual o pedidos aislados.
3. **Efecto de Integración:** Sugiere dinámicamente límites de crédito diferenciados en **[6] Business Partners**.

---

### [23] ASISTENTE COGNITIVO IA (Copilot Empresarial)
- **Ruta de Acceso:** \`/app/ia\` o Pestaña **[23] IA Cognitiva** en el Workspace.
- **Propósito:** Interfaz de lenguaje natural impulsada por Inteligencia Artificial para consultas ejecutivas, auditoría de datos y toma de decisiones.

#### Tarea 23.1: Consultar Disponibilidad y Rentabilidad con Prompt
1. **Acción inicial:** En la caja de chat del asistente, escribir el siguiente prompt:
   \`"¿Cuál es el margen promedio de la gabardina este mes y cuántos rollos tenemos disponibles en Almacén Central?"\`
2. **Presionar:** \`Enter\` o el botón azul de envío.
3. **Resultado en pantalla:** El Asistente IA responde en 1.5 segundos con datos verídicos cruzados del ERP:
   - *Margen promedio de Producto Industrial Alfa:* \`42.8%\`
   - *Existencias actuales en Almacén Central:* \`180 rollos\`
   - *Sugerencia proactiva:* Hay 3 pedidos de entrega programada para la próxima semana por 45 rollos; se recomienda mantener el plan de manufactura activo.

---

### [24] MODELOS PREDICTIVOS & RIESGO CREDITICIO
- **Ruta de Acceso:** \`/app/predictivos\` o Pestaña **[24] Predictivos** en el Workspace.
- **Propósito:** Simulación de regresión logística inferencial (Logit) y pronóstico de series de tiempo (ARIMA).

#### Tarea 24.1: Simular Probabilidad de Mora e Incumplimiento (Logit)
1. **Acción inicial:** En la pestaña *Inferencia Causal*, seleccionar el caso de uso \`Predicción de Mora & Incumplimiento Crediticio (CxC)\`.
2. **Digitar variables en los controles / sliders:**
   - **Días de atraso histórico:** Mover a \`25\` días.
   - **Porcentaje de línea de crédito utilizada:** Mover al \`85%\`.
   - **Antigüedad de la cuenta:** Digitar \`6\` meses.
   - **Facturas en disputa previa:** Digitar \`2\`.
3. **Acción de confirmación:** Hacer clic en **\`⚡ Calcular Probabilidad de Riesgo e Inferencia\`**.
4. **Resultado en pantalla:**
   - El motor logístico calcula la probabilidad (ej. \`78.4% - Riesgo Crítico\`).
   - Se muestra el Odds Ratio y la recomendación: *Exigir pago de contado o garantía prendaria previa al despacho de nuevos pedidos*.

---

### [25] PLANEACIÓN DE LA DEMANDA & S&OP (MRP II)
- **Ruta de Acceso:** \`/app/planeacion\` o Pestaña **[25] Planeación** en el Workspace.
- **Propósito:** Sincronización entre demanda comercial proyectada, capacidad de maquinaria y explosión de materiales MRP.

#### Tarea 25.1: Ejecutar la Sincronización S&OP y Disparar Requerimientos
1. **Acción inicial:** Hacer clic en el botón **\`⚡ Ejecutar Sincronización S&OP (MRP II)\`**.
2. **Resultado en pantalla:**
   - El sistema calcula:
     - Demanda comercial total comprometida (ej. \`50 rollos\`).
     - Déficit neto de materia prima a adquirir (ej. \`600 kg de hilo\`).
     - Carga de trabajo en horas de maquinaria y líneas de producción.
   - Aparece la confirmación: \`✓ Sincronización completada. Se han enviado las solicitudes de abastecimiento a Compras y las órdenes sugeridas a Producción.\`
3. **Efecto de Integración:** Genera las solicitudes correspondientes en los módulos [4] Compras y [5] Producción.

---

## 🚀 LOS 4 CIRCUITOS DE DEMOSTRACIÓN INTEGRADA

Para demostraciones ejecutivas o pruebas de punta a punta, el sistema dispone de 4 circuitos guiados de un solo clic alineados a las fases de contratación del cliente:

| Circuito | Ruta | Módulos Integrados en el Flujo |
| :--- | :--- | :--- |
| **Circuito Fase 1 — Starter (6 Módulos)** | \`/app/circuito-fase1\` | [1] Ventas ➔ [3] Inventario ➔ [4] Compras ➔ [8] CxC ➔ [9] CxP ➔ [12] Contabilidad |
| **Circuito Fase 2 — Express (17 Módulos)** | \`/app/circuito-fase2\` | Starter (6) + [2] CRM, [4.1] ROP Inteligente, [5] Producción, [6] Business Partners, [7] Logística, [10] Tesorería & Cajas, [11] Activos Fijos, [13] RRHH, [14] Nómina, [17] WMS, [27] Administración & Serv. |
| **Circuito Fase 3 — Advanced (22 Módulos)** | \`/app/circuito-fase3\` | Express (17) + [15] Process Suite (BPMN), [16] Process Mining, [19] Dashboards, [20] BI Cubo OLAP, [25] Planeación S&OP |
| **Circuito Fase 4 — Enterprise (28 Módulos)** | \`/app/circuito-fase4\` | Advanced (22) + [18] BI y Reportes IFRS, [21] Big Data IoT, [22] Minería K-Means, [23] IA Cognitiva, [24] Modelos Predictivos, [26] Configuración & Auditoría Inmutable |

### Tarea de Simulación en los Circuitos de Fase:
1. Entrar a la ruta del circuito deseado (ej. \`/app/circuito-fase1\`) o hacer clic en **\`⚡ Flujo Integrado\`** en la parte superior del menú lateral del Workspace.
2. Presionar el botón principal **\`▶ EJECUTAR FLUJO COMPLETO EN VIVO\`** (o presionar paso a paso cada botón de la secuencia).
3. Observar cómo la transacción avanza automáticamente por ventas, inventarios, compras, cuentas por cobrar/pagar, manufactura, activos fijos, tesorería y contabilidad según la fase activa en una sola pantalla interactiva.

---

## 🖥️ ESPACIO DE TRABAJO UNIFICADO (WORKSPACE INTEGRADO)
- **Ruta de Acceso:** \`https://nytex-erp-portal.onrender.com/app/workspace\` (o local \`http://localhost:5173/app/workspace\`).
- **Ventaja Operativa:** Permite al usuario u operador alternar libremente entre los **28 módulos** a través del **menú lateral izquierdo (Sidebar)** persistente y su buscador rápido, sin necesidad de abrir múltiples pestañas del navegador ni perder el contexto de trabajo.
- **Selector de Fase (\`FASE ACTIVA\`):** Filtra la visualización para mostrar exactamente los módulos de cada plan (**Fase 1: 6 módulos**, **Fase 2: 17 módulos**, **Fase 3: 22 módulos**, **Fase 4: 28 módulos**).
`;

// Escribir el archivo Markdown
const mdPath = path.join(docDir, 'Guia_de_Simulacion_Modulos_NyTEX_ERP.md');
fs.writeFileSync(mdPath, mdContent, 'utf8');
console.log('✅ Archivo Markdown actualizado exitosamente en:', mdPath);

// ==========================================
// 2. GENERACIÓN DEL ARCHIVO HTML (.html)
// ==========================================

function formatInline(str) {
  const codePlaceholders = [];
  let formatted = str.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codePlaceholders.length;
    codePlaceholders.push(`<code>${code}</code>`);
    return `@@CODE_${idx}@@`;
  });

  formatted = formatted
    .replace(/\$\$(.*?)\$\$/g, (_, expr) => {
      const cleanExpr = expr
        .replace(/\\text\{([^}]+)\}/g, '$1')
        .replace(/\\times/g, '×');
      return `<div class="math-block">${cleanExpr}</div>`;
    })
    .replace(/\$([A-Za-z]{1,3}|[^$<>@]*\\times[^$<>@]*)\$/g, (_, expr) => {
      const cleanExpr = expr
        .replace(/\\text\{([^}]+)\}/g, '$1')
        .replace(/\\times/g, '×');
      return `<span class="math-inline">${cleanExpr}</span>`;
    })
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');

  return formatted.replace(/@@CODE_(\d+)@@/g, (_, idx) => codePlaceholders[Number(idx)]);
}

function markdownToHtml(md) {
  const lines = md.split('\n');
  let inList = false;
  let inOrderedList = false;
  let inTable = false;
  let tableHasHeader = false;
  let processedLines = [];

  for (let i = 0; i < lines.length; i++) {
    let rawLine = lines[i];
    let line = rawLine.trim();

    if (line.startsWith('# ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; tableHasHeader = false; }
      processedLines.push(`<h1 class="doc-title">${formatInline(line.substring(2))}</h1>`);
      continue;
    }
    if (line.startsWith('## ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; tableHasHeader = false; }
      processedLines.push(`<h2 class="section-title">${formatInline(line.substring(3))}</h2>`);
      continue;
    }
    if (line.startsWith('### ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; tableHasHeader = false; }
      processedLines.push(`<h3 class="module-title">${formatInline(line.substring(4))}</h3>`);
      continue;
    }
    if (line.startsWith('#### ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; tableHasHeader = false; }
      processedLines.push(`<h4 class="task-title">${formatInline(line.substring(5))}</h4>`);
      continue;
    }

    if (line === '---') {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; tableHasHeader = false; }
      processedLines.push('<hr class="divider" />');
      continue;
    }

    if (line.startsWith('> ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; tableHasHeader = false; }
      processedLines.push(`<div class="note-box">${formatInline(line.substring(2))}</div>`);
      continue;
    }

    if (line.startsWith('|')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (!inTable) {
        processedLines.push('<div class="table-responsive"><table class="data-table">');
        inTable = true;
        tableHasHeader = false;
      }
      if (/^\|[\s:-]+\|/.test(line) && !/[a-zA-Z0-9]/.test(line)) {
        continue;
      }
      const cells = line.split('|').filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
      if (!tableHasHeader) {
        processedLines.push('<thead><tr>' + cells.map(c => `<th>${formatInline(c.trim())}</th>`).join('') + '</tr></thead><tbody>');
        tableHasHeader = true;
      } else {
        processedLines.push('<tr>' + cells.map(c => `<td>${formatInline(c.trim())}</td>`).join('') + '</tr>');
      }
      continue;
    } else if (inTable) {
      processedLines.push('</tbody></table></div>');
      inTable = false;
      tableHasHeader = false;
    }

    if (line.startsWith('- ')) {
      const indentSpaces = rawLine.match(/^(\s*)/)[1].length;
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      const listClass = indentSpaces >= 5 ? 'custom-list sub-list-2' : indentSpaces >= 2 ? 'custom-list sub-list' : 'custom-list';
      if (!inList) {
        processedLines.push(`<ul class="${listClass}">`);
        inList = listClass;
      } else if (inList !== listClass) {
        processedLines.push('</ul>');
        processedLines.push(`<ul class="${listClass}">`);
        inList = listClass;
      }
      processedLines.push(`<li>${formatInline(line.substring(2))}</li>`);
    } else if (/^\d+\.\s/.test(line)) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
      const stepNum = parseInt(numMatch[1], 10);
      const content = numMatch[2];
      if (!inOrderedList) {
        processedLines.push(stepNum > 1 ? `<ol class="task-steps" start="${stepNum}">` : '<ol class="task-steps">');
        inOrderedList = true;
      }
      processedLines.push(`<li>${formatInline(content)}</li>`);
    } else {
      if (inList) {
        processedLines.push('</ul>');
        inList = false;
      }
      if (inOrderedList) {
        processedLines.push('</ol>');
        inOrderedList = false;
      }
      if (line.length > 0) {
        processedLines.push(`<p class="doc-text">${formatInline(line)}</p>`);
      }
    }
  }

  if (inList) processedLines.push('</ul>');
  if (inOrderedList) processedLines.push('</ol>');
  if (inTable) processedLines.push('</tbody></table></div>');

  return processedLines.join('\n');
}

const bodyHtml = markdownToHtml(mdContent);

const fullHtml = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Guía de Simulación Operativa NyTEX ERP - Versión 4.0</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 16mm 14mm 16mm 14mm;
      @bottom-right {
        content: "Página " counter(page);
      }
    }
    
    * {
      box-sizing: border-box;
    }

    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', Helvetica, Arial, sans-serif;
      color: #1e293b;
      background: #ffffff;
      font-size: 10pt;
      line-height: 1.5;
      margin: 0;
      padding: 0;
    }

    /* Portada / Cabecera Principal */
    .header-banner {
      background: linear-gradient(135deg, #0A2540 0%, #0F3E6D 60%, #09A9E8 100%);
      color: white;
      padding: 22px 26px;
      border-radius: 10px;
      margin-bottom: 20px;
      border-left: 6px solid #00D4B2;
      box-shadow: 0 4px 12px rgba(10, 37, 64, 0.15);
    }

    .header-banner .badge {
      display: inline-block;
      background: rgba(255, 255, 255, 0.18);
      color: #e0f2fe;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 6px;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .header-banner h1 {
      margin: 4px 0 6px 0;
      font-size: 18pt;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: -0.5px;
      line-height: 1.2;
    }

    .header-banner p {
      margin: 3px 0;
      font-size: 8.5pt;
      color: #e2e8f0;
    }

    /* Tipografía y Títulos */
    .doc-title {
      font-size: 16pt;
      font-weight: 900;
      color: #0A2540;
      margin: 18px 0 10px 0;
      letter-spacing: -0.4px;
      border-bottom: 2px solid #0A2540;
      padding-bottom: 4px;
    }

    .section-title {
      font-size: 13pt;
      font-weight: 800;
      color: #0F3E6D;
      background: #f1f5f9;
      padding: 8px 14px;
      border-radius: 6px;
      margin: 22px 0 10px 0;
      border-left: 4px solid #09A9E8;
      break-after: avoid;
      page-break-after: avoid;
    }

    .module-title {
      font-size: 11.5pt;
      font-weight: 700;
      color: #1e3a8a;
      margin: 16px 0 8px 0;
      padding-bottom: 4px;
      border-bottom: 1px solid #cbd5e1;
      break-after: avoid;
      page-break-after: avoid;
    }

    .task-title {
      font-size: 10.5pt;
      font-weight: 700;
      color: #0f766e;
      margin: 12px 0 6px 0;
      background: #f0fdf4;
      padding: 4px 8px;
      border-radius: 4px;
      border-left: 3px solid #10b981;
      break-after: avoid;
      page-break-after: avoid;
    }

    .doc-text {
      margin: 4px 0;
      color: #334155;
    }

    /* Listas */
    .custom-list {
      margin: 4px 0 10px 18px;
      padding: 0;
      color: #334155;
    }

    .custom-list.sub-list {
      margin: 2px 0 8px 36px;
      list-style-type: circle;
    }

    .custom-list.sub-list-2 {
      margin: 2px 0 6px 52px;
      list-style-type: square;
    }

    .custom-list li {
      margin-bottom: 3px;
    }

    .task-steps {
      margin: 4px 0 6px 20px;
      padding: 0;
      color: #1e293b;
    }

    .task-steps li {
      margin-bottom: 5px;
      line-height: 1.45;
    }

    /* Código y Badges */
    code {
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      background: #f1f5f9;
      color: #0369a1;
      padding: 1px 5px;
      border-radius: 4px;
      font-size: 8.5pt;
      border: 1px solid #e2e8f0;
      font-weight: 600;
    }

    .math-block {
      background: #f8fafc;
      border: 1px dashed #cbd5e1;
      border-radius: 6px;
      padding: 8px 12px;
      font-family: 'Consolas', monospace;
      font-weight: 700;
      color: #0369a1;
      margin: 8px 0;
      text-align: center;
    }

    .math-inline {
      font-weight: 700;
      color: #0369a1;
    }

    .divider {
      border: 0;
      height: 1px;
      background: #e2e8f0;
      margin: 16px 0;
    }

    .note-box {
      background: #f0f9ff;
      border-left: 4px solid #0284c7;
      border-radius: 6px;
      padding: 8px 12px;
      margin: 8px 0 12px 0;
      font-size: 9pt;
      color: #0c4a6e;
      line-height: 1.45;
    }

    /* Tablas */
    .table-responsive {
      margin: 12px 0;
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5pt;
      margin: 6px 0 12px 0;
    }

    .data-table th, .data-table td {
      border: 1px solid #cbd5e1;
      padding: 6px 10px;
      text-align: left;
    }

    .data-table th {
      background: #0A2540;
      color: #ffffff;
      font-weight: 700;
    }

    .data-table tr:nth-child(even) {
      background: #f8fafc;
    }

    /* Footer */
    .doc-footer {
      margin-top: 24px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      font-size: 7.5pt;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>

  <div class="header-banner">
    <div class="badge">MANUAL Y GUÍA DE SIMULACIÓN OPERATIVA</div>
    <h1>NyTEX ERP • Guía de Simulación Tarea por Tarea</h1>
    <p><strong>Plataforma:</strong> NyTEX Business Cloud & Enterprise ERP • <strong>Versión:</strong> 4.0 Integral Actualizada (Diciembre 2026)</p>
    <p><strong>Espacio Unificado:</strong> https://nytex-erp-portal.onrender.com/app/workspace • <strong>Cobertura:</strong> 28 Módulos en 4 Fases (6 / 17 / 22 / 28), Ventas Multi-Sucursal & 4 Modalidades de Despacho, CRM Kanban 6 Etapas + Correo Real/IMAP, 3-Way Match Bodega, Buzón DTE Compartido & 4 Circuitos</p>
  </div>

  ${bodyHtml}

  <div class="doc-footer">
    <div>NyTEX ERP © 2026 Consultores NyT. Todos los derechos reservados.</div>
    <div>Documento Confidencial para Capacitación y Simulación de Procesos Empresariales.</div>
  </div>

</body>
</html>
`;

const htmlPath = path.join(docDir, 'Guia_de_Simulacion_Modulos_NyTEX_ERP.html');
fs.writeFileSync(htmlPath, fullHtml, 'utf8');
console.log('✅ Archivo HTML generado exitosamente en:', htmlPath);

// ==========================================
// 3. GENERACIÓN DEL ARCHIVO PDF (.pdf)
// ==========================================

async function generatePdf() {
  console.log('📄 Generando PDF con Playwright...');
  try {
    const { chromium } = require('playwright');
    const browser = await chromium.launch({ channel: 'msedge', headless: true });
    const page = await browser.newPage();
    
    // Cargar el HTML local
    const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'domcontentloaded' });
    
    const pdfPath = path.join(docDir, 'Guia_de_Simulacion_Modulos_NyTEX_ERP.pdf');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      margin: {
        top: '16mm',
        bottom: '16mm',
        left: '14mm',
        right: '14mm'
      },
      printBackground: true
    });
    
    await browser.close();
    console.log('🎉 Archivo PDF generado exitosamente en:', pdfPath);

    // Sincronizar copia oficial en Manuales de usuarios NyTEX
    const manualsDir = path.join(__dirname, 'Manuales de usuarios NyTEX');
    if (fs.existsSync(manualsDir)) {
      const officialPdfPath = path.join(manualsDir, '1. NyTEX ERP - Guia_de_Simulacion_Modulos_NyTEX_ERP.pdf');
      fs.copyFileSync(pdfPath, officialPdfPath);
      console.log('📚 Copia oficial sincronizada en:', officialPdfPath);
    }
  } catch (err) {
    console.warn('⚠️ No se pudo generar el PDF con Playwright directamente:', err.message);
  }
}

generatePdf();
