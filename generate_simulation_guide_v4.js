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

### [1] MÓDULO DE VENTAS (Order-to-Cash)
- **Ruta de Acceso:** \`/app/ventas\` o Pestaña **[1] Ventas** en el Workspace.
- **Propósito:** Captura de cotizaciones, confirmación de pedidos, orden de surtido y facturación electrónica certificada (DTE).

#### Tarea 1.1: Captura de Nueva Cotización / Pedido de Venta
1. **Acción inicial:** Hacer clic en el botón superior derecho **\`+ NUEVA ORDEN / COTIZACIÓN\`**.
2. **Campos a registrar en el modal:**
   - **Cliente:** Seleccionar del menú desplegable \`BP-001 | Confecciones Modernas S.A.\`.
   - **Dirección de Entrega:** Verificar que se autocomplete \`Av. Central #120, Parque Industrial Norte\`.
   - **Términos de Pago:** Seleccionar \`Crédito 30 días\`.
   - **Buscador Rápido de Catálogo / Partidas:**
     - En el buscador digitar \`Gabardina\` o seleccionar la categoría \`Producto Terminado\`.
     - Presionar **\`+ Agregar a la orden\`** en el artículo \`PT-IND-101 | Lote de Producto Terminado Estándar (Modelo Alfa)\`.
     - Alternativamente, en la tabla de partidas escribir directamente:
       - **SKU:** \`PT-TEL-101\`
       - **Descripción:** \`Lote Producto Terminado Modelo Alfa (PT-101)\`
       - **Cantidad:** Digitar \`10\`
       - **Precio Unitario ($):** Verificar \`1,850.00\`
   - Si se requiere una segunda partida, hacer clic en **\`+ Agregar Partida\`** y capturar:
     - **SKU:** \`SKU-MEZ-01\`
     - **Descripción:** \`Rollo Mezclilla Denim 12oz Índigo Strech\`
     - **Cantidad:** Digitar \`5\`
     - **Precio Unitario ($):** \`2,400.00\`
   - **Resumen Financiero:** Verificar que el sistema calcula automáticamente:
     - Subtotal: \`$30,500.00\`
     - IVA (13%): \`$3,965.00\`
     - Total: \`$34,465.00\`
3. **Acción de confirmación:** Hacer clic en el botón verde **\`Crear Orden\`**.
4. **Resultado en pantalla:**
   - Aparece notificación: \`✓ Cotización SO-XXXX creada exitosamente.\`
   - La nueva orden aparece en la primera fila de la tabla con el badge amarillo **\`Cotización\`**.
5. **Efecto de Integración:** La cotización queda registrada en el historial comercial disponible para seguimiento en el CRM y planeación S&OP.

#### Tarea 1.2: Confirmar Pedido en Firme y Disparar Surtido a Almacén (WMS)
1. **Acción inicial:** En la tabla de órdenes, ubicar la orden recién creada (estado \`Cotización\`) y hacer clic en el botón **\`⚡ Confirmar ➔ WMS\`**.
2. **Resultado en pantalla:**
   - El estado de la orden cambia inmediatamente a badge azul **\`En Proceso\`**.
   - Aparece la alerta: \`Orden SO-XXXX confirmada. Se ha generado la Tarea de Picking en WMS.\`
3. **Efecto de Integración:** Se genera automáticamente una orden de surtido en **[17] WMS** con los códigos de barras de los rollos listos para escanear en los racks.

#### Tarea 1.3: Emitir Factura Electrónica y Enviar a Cuentas por Cobrar (CxC)
1. **Acción inicial:** Una vez preparado o entregado el pedido (o directamente sobre la orden confirmada), hacer clic en el botón **\`🧾 Facturar ➔ CxC\`**.
2. **Resultado en pantalla:**
   - El estado de la orden cambia a **\`Facturada\`**.
   - Se muestra la alerta: \`Factura FAC-XXXX generada y enviada a Cuentas por Cobrar.\`
3. **Efecto de Integración:**
   - Descuenta físicamente las existencias en **[3] Inventario**.
   - Crea el título de crédito en **[8] CxC** con el saldo por cobrar.
   - Dispara en **[12] Contabilidad** la **Póliza de Diario** (Cargo a Clientes CxC, Abono a Ventas e Impuestos Trasladados).

---

### [2] MÓDULO DE CRM (Embudo Comercial y Oportunidades)
- **Ruta de Acceso:** \`/app/crm\` o Pestaña **[2] CRM** en el Workspace.
- **Propósito:** Gestión de prospectos (leads), avance de etapas en pipeline y cálculo de probabilidad de cierre.

#### Tarea 2.1: Registrar Nueva Oportunidad Comercial
1. **Acción inicial:** Hacer clic en el botón superior derecho **\`+ NUEVA OPORTUNIDAD\`**.
2. **Campos a registrar en el modal:**
   - **Título del Trato / Negocio:** Digitar \`Suministro Anual de Popelina y Gabardina\`.
   - **Empresa / Prospecto:** Digitar \`Corporación Industrial del Bajío S.A.\`.
   - **Valor Estimado ($):** Digitar \`45,000\`.
   - **Etapa Inicial:** Seleccionar \`Nuevo\` o \`Contactado\`.
   - **Prioridad:** Seleccionar \`Alta\`.
   - **Fecha Objetivo de Cierre:** Seleccionar fecha futura (ej. \`15/10/2026\`).
3. **Acción de confirmación:** Hacer clic en **\`Guardar Oportunidad\`**.
4. **Resultado en pantalla:** La tarjeta de la oportunidad se incorpora a la primera columna (**Nuevo**) del tablero Kanban, y el KPI *Valor del Pipeline* se incrementa en \`$45,000\`.

#### Tarea 2.2: Avanzar Oportunidad por el Embudo Kanban
1. **Acción inicial:** Arrastrar la tarjeta o hacer clic en los controles de avance de la oportunidad:
   - Pasar de **Nuevo** ➔ **Contactado** (después de llamada inicial de prospección).
   - Pasar de **Contactado** ➔ **Calificado** (al validar capacidad financiera y volumen requerido).
   - Pasar de **Calificado** ➔ **Cotizado** (al enviar propuesta formal desde el módulo [1] Ventas).
   - Pasar de **Cotizado** ➔ **Ganado**.
2. **Resultado en pantalla:** Al mover la oportunidad a **Ganado**, el contador *Ganado este mes* suma el importe y la tasa de conversión global del CRM se recalcula en tiempo real.

---

### [3] MÓDULO DE INVENTARIO Y STOCK
- **Ruta de Acceso:** \`/app/inventario\` o Pestaña **[3] Inventario** en el Workspace.
- **Propósito:** Catálogo maestro de artículos (SKUs), control de existencias por almacén, lotes, caducidades y valorización PEPS.

#### Tarea 3.1: Alta de Nuevo Artículo en Catálogo Maestro (SKU)
1. **Acción inicial:** Hacer clic en el botón superior derecho **\`+ NUEVO PRODUCTO / ARTÍCULO\`**.
2. **Campos a registrar en el modal:**
   - **Código SKU:** Digitar \`MP-HIL-501\`.
   - **Nombre / Descripción:** Digitar \`Materia Prima Sintética Grado Industrial MP-02\`.
   - **Categoría:** Seleccionar \`Materia Prima\` (opciones: *Materia Prima, Producto en Proceso, Producto Terminado, Insumos / Químicos*).
   - **Almacén Principal:** Seleccionar \`Almacén Central Materias Primas\` (o \`Bodega Planta 1\`).
   - **Unidad de Medida:** Seleccionar \`kg\` (o \`metros\`, \`piezas\`, \`rollos\`).
   - **Costo Unitario ($):** Digitar \`85.50\`.
   - **Precio de Venta ($):** Dejar en blanco o digitar \`120.00\`.
   - **Stock Inicial:** Digitar \`1,200\`.
   - **Stock Mínimo (Alerta de Reorden):** Digitar \`300\`.
   - **Stock Máximo:** Digitar \`3,000\`.
3. **Acción de confirmación:** Hacer clic en el botón verde **\`Guardar en Catálogo\`**.
4. **Resultado en pantalla:** El nuevo SKU aparece en la tabla con badge verde de *Stock Óptimo* y el valor total del inventario aumenta en \`$102,600.00\`.

#### Tarea 3.2: Registrar Ajuste Manual de Inventario (Entrada / Salida)
1. **Acción inicial:** Hacer clic en el botón **\`⚖️ Registrar Ajuste de Inventario\`**.
2. **Campos a registrar en el modal:**
   - **Artículo / SKU:** Seleccionar \`MP-HIL-501\`.
   - **Tipo de Movimiento:** Seleccionar \`Entrada (+)\` o \`Salida (-)\`.
   - **Cantidad:** Digitar \`100\`.
   - **Motivo del Ajuste:** Seleccionar \`Reconteo Físico Auditoría\` (opciones: *Merma de Operación, Daño por Humedad, Muestra Comercial*).
3. **Acción de confirmación:** Hacer clic en **\`Aplicar Ajuste Físico\`**.
4. **Resultado en pantalla:** El stock se actualiza a 1,300 kg y se genera un registro en el Kardex físico.
5. **Efecto de Integración:** Genera en **[12] Contabilidad** la póliza de variación de existencias.

#### Tarea 3.3: Recepción Física y Validación 3-Way Match en Bodega (Órdenes de Compra OC-PO & DTEs)
1. **Acción inicial:** Al ingresar a **[3] Inventario**, verificar el **banner de alerta ámbar** superior (o el botón **\`📦 RECEPCIONES BODEGA (OC & DTE)\`**) que muestra el contador de órdenes de compra (\`REC-PO-...\`) y facturas DTE (\`REC-DTE-...\`) esperando conteo físico.
2. **Abrir recepción pendiente:** Hacer clic en **\`📦 Confirmar Bodega & Kardex\`** sobre la fila pendiente en estado \`Pendiente Bodega\`.
3. **Captura del conteo físico real:**
   - Verificar **Responsable de Bodega**, **Almacén Destino** y documentar observaciones de descarga.
   - Homologar cada partida con su **SKU Interno** y **Factor de Conversión** (ej. 1 fardo = 4 unidades internas).
   - Digitar en **\`Cant. Física Recibida\`** exactamente lo que llegó al andén (si la entrega es incompleta, ingresar la cantidad real menor a lo pedido/facturado; incluso \`0\`).
4. **Acción de confirmación:** Hacer clic en **\`✅ Confirmar Recepción y Actualizar Kardex\`**.
5. **Resultado en pantalla y Efecto de Integración:**
   - **En Órdenes de Compra (\`OC-PO\`):** Ingresa al **Kardex [3]** (recalculando CPP según Art. 142-A C.T.), provisiona **[9] CxP** y genera la póliza en **[12] Contabilidad** **exclusivamente por las unidades físicamente contadas**. Si faltaron unidades, la OC queda en estado \`Recepción Parcial (Backorder)\` para recibir posteriormente con **\`📥 Recibir Faltante Pendiente\`** o cerrar el saldo con **\`🚫 Cerrar Saldo Faltante OC\`**.
   - **En Facturas DTE (\`DTE-03/01\`):** Ingresa al Kardex solo lo recibido; si hubo faltante, reclasifica automáticamente el costo neto faltante a la cuenta puente \`1104-09 Reclamos a Proveedores\` en **[12] Contabilidad** y activa la retención \`En Disputa / Faltante\` en **[9] CxP** hasta entrega complementaria o cierre con Nota de Crédito (\`DTE-05\`).

---

### [4] MÓDULO DE COMPRAS & ABASTECIMIENTO (Procure-to-Pay)
- **Ruta de Acceso:** \`/app/compras\` o Pestaña **[4] Compras** en el Workspace (identificado como **Módulo [4] NyTEX Compras & Abastecimiento** en total sincronía con el menú lateral *Flujo Integrado*).
- **Propósito:** Emisión de Órdenes de Compra (PO) con condiciones heredadas de **[6] Business Partners**, despacho a validación física en **[3] Bodega** (segregación de funciones en 2 pasos) y gestión del **Buzón DTE Correo (Proveedores)** compartido con **[12] Contabilidad**.

#### Tarea 4.1: Crear Orden de Compra (PO) a Proveedor
1. **Acción inicial:** En la pestaña **\`🛒 Órdenes de Compra (PO)\`**, hacer clic en el botón **\`+ NUEVA ORDEN DE COMPRA (PO)\`**.
2. **Campos a registrar en el modal:**
   - **Proveedor (Business Partner):** Seleccionar \`PRV-001 | Suministros Industriales del Norte S.A.\`.
   - **Condiciones de Pago (Heredadas de [6] Business Partners):** El sistema carga automáticamente el plazo contractual del proveedor (ej. \`Crédito 45 días\` o \`Contado\`), determinando si al confirmarse en bodega nacerá un pasivo por pagar (\`Al Corriente\`) o una compra liquidada al instante (\`Liquidada $0.00\` con Póliza de Egreso).
   - **Fecha Prometida de Entrega:** Seleccionar fecha programada.
   - **Partida 1:**
     - **SKU:** Seleccionar \`MP-MAT-101 | Materia Prima Base A\`
     - **Cantidad:** Digitar \`500\` kg
     - **Precio Unitario ($):** Verificar \`125.00\` (Subtotal: $62,500.00)
   - **Partida 2 (clic en \`+ Agregar Insumo\`):**
     - **SKU:** Seleccionar \`MP-MAT-202 | Componente Industrial B\`
     - **Cantidad:** Digitar \`200\` kg
     - **Precio Unitario ($):** Verificar \`138.00\` (Subtotal: $27,600.00)
   - **Resumen:** Subtotal \`$90,100.00\` + IVA (13%) \`$11,713.00\` = Total \`$101,813.00\`.
3. **Acción de confirmación:** Hacer clic en **\`Emitir Orden de Compra\`**.
4. **Resultado en pantalla:** La orden aparece con folio \`PO-YYYY-XXX\` y estatus **\`Aprobada\`**. **Aún no modifica inventario, CxP ni contabilidad.**

#### Tarea 4.2: Recepción en 2 Pasos — Envío a Validación Física en Bodega [3] (Segregación de Funciones)
1. **Paso 1 — Desde [4] Compras:** Sobre la orden en estado \`Aprobada\`, hacer clic en el botón **\`📤 Enviar a Bodega (Validación Física)\`**.
   - **Resultado inmediato:** El estado de la PO cambia a badge ámbar **\`En Validación Bodega\`** y se crea la orden de recepción \`REC-PO-YYYY-XXX\` en **[3] Inventario**. **Cero impacto prematuro en stock, CxP ni Contabilidad** hasta que bodega cuente físicamente.
2. **Paso 2 — Desde [3] Inventario (Bodega):** El almacenista hace clic en **\`📦 RECEPCIONES BODEGA (OC & DTE)\`** (o en el enlace directo de la alerta ámbar), cuenta físicamente las unidades recibidas y confirma en **\`✅ Confirmar Recepción y Actualizar Kardex\`** (ver Tarea 3.3).
3. **Efecto de Integración Automatizada (disparado exclusivamente al confirmar Bodega [3]):**
   - **[3] Inventario:** Incrementa el Kardex únicamente por las unidades físicamente recibidas y recalcula el Costo Promedio Ponderado (CPP).
   - **[9] CxP:** Genera automáticamente la cuenta por pagar (\`CXP-YYYY-XXX\`) por el monto real recibido (en Crédito con vencimiento automático; en Contado como \`Liquidada $0.00\`).
   - **[12] Contabilidad:** Emite la **Póliza de Provisión de Compra** (o **Póliza de Egreso** si es Contado) cuadrada al centavo por el valor físico recibido.
   - **[4] Compras:** Actualiza la PO a **\`Recibida en Almacén\`** (o **\`Recepción Parcial (Backorder)\`** si faltaron unidades; si Bodega rechaza/omite la recepción, la PO regresa limpiamente a **\`Aprobada\`**).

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
- **Propósito:** Surtido físico guiado por código de barras, empaque de mercancía y traspaso a logística.

#### Tarea 17.1: Ejecutar Picking con Lector de Código de Barras
1. **Acción inicial:** En la tabla de tareas de surtido, ubicar la tarea originada por Ventas en estado \`Pendiente\`.
2. **Acción en pantalla:** Hacer clic en el botón azul **\`▶ Iniciar Picking\`**.
3. **Verificación visual:** El estado cambia a **\`En Picking\`**. Se muestra la lista de rollos a surtir con su ubicación en racks (ej. *Rack B-03, Pasillo 2*).
4. **Lectura de código:** Simular la lectura con pistola láser haciendo clic en la casilla de validación de código de barras.

#### Tarea 17.2: Finalizar Empaque y Liberar a Despacho
1. **Acción inicial:** Una vez recolectadas las piezas, presionar el botón morado **\`📦 Finalizar Empaque\`**.
2. **Paso final:** Hacer clic en el botón verde **\`🚀 Liberar a Despacho\`**.
3. **Resultado en pantalla:** El estatus cambia a **\`Listo para Despacho\`**.
4. **Efecto de Integración:** Se genera automáticamente una guía de envío en **[7] Logística** con chofer y unidad preasignada.

---

### [7] MÓDULO DE LOGÍSTICA Y DISTRIBUCIÓN
- **Ruta de Acceso:** \`/app/logistica\` o Pestaña **[7] Logística** en el Workspace.
- **Propósito:** Gestión de unidades de transporte, seguimiento de ruta (tracking) y confirmación de entrega física.

#### Tarea 7.1: Iniciar Ruta de Tránsito de Mercancía
1. **Acción inicial:** En la tabla de despachos, ubicar el embarque en estatus \`Programado\`.
2. **Acción en pantalla:** Hacer clic en el botón **\`🚛 Iniciar Ruta de Tránsito\`**.
3. **Resultado en pantalla:** El estado avanza a **\`En Tránsito\`** (badge amarillo animado) y se activa el cronómetro de tiempo en ruta.

#### Tarea 7.2: Ingreso a Zona de Reparto y Confirmación de Entrega
1. **Acción inicial:** Al llegar a la ciudad de destino, hacer clic en **\`📍 Entrar en Zona de Reparto\`** (estado: \`En Reparto\`).
2. **Acción de entrega:** Al recibir el acuse firmado del cliente, hacer clic en el botón verde **\`✅ Confirmar Entrega al Cliente\`**.
3. **Resultado en pantalla:** El envío pasa a **\`Entregado\`**.
4. **Efecto de Integración:** Actualiza la orden de venta en **[1] Ventas** a estatus *Entregada* y notifica al área de cobranza en **[8] CxC**.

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
- **Propósito:** Control de cartera de clientes, facturación directa y aplicación de cobranzas bancarias.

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
1. **Pasivos Automáticos:** Toda Orden de Compra confirmada físicamente en **[3] Bodega** (por el monto real recibido) y toda factura ingresada por el **Buzón DTE** aparece automáticamente en esta tabla con validación anti-duplicidad:
   - Si las condiciones heredadas de **[6] Business Partners** son **Crédito**, nace en estado \`Al Corriente\` con vencimiento automático.
   - Si son **Contado**, nace en estado \`Liquidada\` (\`$0.00\` pendiente) ligada a su Póliza de Egreso.
   - Si en Bodega se detectó faltante en un DTE, aparece en estado **\`En Disputa / Faltante\`** con badge **\`🔒 Retenido: $X.XX\`** (bloqueando pagos en exceso).
2. **Registro manual (gastos directos sin OC):** Hacer clic en **\`+ REGISTRAR FACTURA DE PROVEEDOR\`**, seleccionar proveedor, folio fiscal, fecha de vencimiento, monto con impuestos y concepto, y confirmar con **\`Guardar Cuenta por Pagar\`**.

#### Tarea 9.2: Dispersión Bancaria y Liquidación de Pasivo (Respetando Tope 3-Way Match)
1. **Acción inicial:** En la tabla de cuentas por pagar, ubicar la factura a liquidar y presionar el botón morado **\`💳 Pagar Factura\`**.
   - Si la factura tiene estatus \`En Disputa / Faltante\`, el modal pre-llena automáticamente el **Máximo liberable sin pagar faltante** (\`Saldo − Retenido\`) y el servidor bloquea cualquier pago superior.
2. **Campos a registrar:**
   - **Cuenta Bancaria Origen:** Seleccionar \`Banco Corporativo Principal - Cuenta Operativa USD\`.
   - **Método de Dispersión:** Seleccionar \`Transferencia Bancaria Electrónica\`.
   - **Monto a Liquidar ($):** Verificar el saldo disponible o máximo liberable.
   - **Folio de Autorización / Referencia:** Digitar \`TRANS-PAGO-00412\`.
3. **Acción de confirmación:** Hacer clic en **\`Ejecutar Dispersión Bancaria\`**.
4. **Resultado en pantalla:** El pasivo queda saldado con estatus verde **\`Liquidada\`** (o amortizado si fue pago parcial seguro).
5. **Efecto de Integración:**
   - **[10] Tesorería:** Resta el monto liquidado de la cuenta bancaria vinculada (\`1101-*\`).
   - **[12] Contabilidad:** Genera la **Póliza de Egresos** (Cargo a Subcuenta Auxiliar Proveedor \`2101-01-xx\`, Abono a Bancos \`1101-*\`).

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
  return str
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\$\$(.*?)\$\$/g, '<div class="math-block">$1</div>')
    .replace(/\$(.*?)\$/g, '<span class="math-inline">$1</span>');
}

function markdownToHtml(md) {
  const lines = md.split('\n');
  let inList = false;
  let inOrderedList = false;
  let inTable = false;
  let processedLines = [];

  for (let i = 0; i < lines.length; i++) {
    let rawLine = lines[i];
    let line = rawLine.trim();

    if (line.startsWith('# ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; }
      processedLines.push(`<h1 class="doc-title">${formatInline(line.substring(2))}</h1>`);
      continue;
    }
    if (line.startsWith('## ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; }
      processedLines.push(`<h2 class="section-title">${formatInline(line.substring(3))}</h2>`);
      continue;
    }
    if (line.startsWith('### ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; }
      processedLines.push(`<h3 class="module-title">${formatInline(line.substring(4))}</h3>`);
      continue;
    }
    if (line.startsWith('#### ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; }
      processedLines.push(`<h4 class="task-title">${formatInline(line.substring(5))}</h4>`);
      continue;
    }

    if (line === '---') {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; }
      processedLines.push('<hr class="divider" />');
      continue;
    }

    if (line.startsWith('> ')) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (inTable) { processedLines.push('</tbody></table></div>'); inTable = false; }
      processedLines.push(`<div class="note-box">${formatInline(line.substring(2))}</div>`);
      continue;
    }

    if (line.startsWith('|')) {
      if (!inTable) {
        processedLines.push('<div class="table-responsive"><table class="data-table">');
        inTable = true;
      }
      if (line.includes('---')) {
        continue;
      }
      const cells = line.split('|').filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
      const isHeader = !processedLines.some(l => l.includes('<tbody>'));
      if (isHeader && !processedLines.some(l => l.includes('<thead>'))) {
        processedLines.push('<thead><tr>' + cells.map(c => `<th>${formatInline(c.trim())}</th>`).join('') + '</tr></thead><tbody>');
      } else {
        processedLines.push('<tr>' + cells.map(c => `<td>${formatInline(c.trim())}</td>`).join('') + '</tr>');
      }
      continue;
    } else if (inTable) {
      processedLines.push('</tbody></table></div>');
      inTable = false;
    }

    if (line.startsWith('- ')) {
      if (inOrderedList) { processedLines.push('</ol>'); inOrderedList = false; }
      if (!inList) {
        processedLines.push('<ul class="custom-list">');
        inList = true;
      }
      processedLines.push(`<li>${formatInline(line.substring(2))}</li>`);
    } else if (/^\d+\.\s/.test(line)) {
      if (inList) { processedLines.push('</ul>'); inList = false; }
      if (!inOrderedList) {
        processedLines.push('<ol class="task-steps">');
        inOrderedList = true;
      }
      const content = line.replace(/^\d+\.\s/, '');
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
    }

    .module-title {
      font-size: 11.5pt;
      font-weight: 700;
      color: #1e3a8a;
      margin: 16px 0 8px 0;
      padding-bottom: 4px;
      border-bottom: 1px solid #cbd5e1;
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

    .custom-list li {
      margin-bottom: 3px;
    }

    .task-steps {
      margin: 4px 0 12px 20px;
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
    <p><strong>Espacio Unificado:</strong> https://nytex-erp-portal.onrender.com/app/workspace • <strong>Cobertura:</strong> 28 Módulos en 4 Fases (6 / 17 / 22 / 28), 3-Way Match Bodega, Buzón DTE Compartido & 4 Circuitos</p>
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
  } catch (err) {
    console.warn('⚠️ No se pudo generar el PDF con Playwright directamente:', err.message);
  }
}

generatePdf();
