# -*- coding: utf-8 -*-
"""
Datos Maestros y Procedimientos Operativos: Fase 3 Advanced (Gobernanza y Procesos)
Módulos: [15] Synex Process Suite (BPMN), [16] Process Mining, [19] Dashboards Ejecutivos,
         [20] BI Cubo OLAP y [25] Planeación S&OP / MRP II.
"""

FASE3_MODULES = [
    {
        "num": "15",
        "name": "Synex Process Suite (Modelador BPMN & Workflows)",
        "folder_name": "Modulo 15 NyTEX Process Suite",
        "phase_label": "Fase 3: Advanced (Gobernanza y Procesos)",
        "phase_dir": "Fase 3 Advanced",
        "macro_area": "Área 7: Gobernanza y TI",
        "circuit": "Business Process Management (BPM)",
        "subtitle": "Motor de Modelado y Ejecución Digital de Procesos: Diseñador Visual Drag-and-Drop BPMN 2.0, Flujos de Aprobación Multinivel, Reglas de Negocio y Bandeja Unificada",
        "entities": "Diagramas de Proceso BPMN, Instancias de Flujo (CASE-XXXX), Tareas Pendientes, Compuertas Lógicas y Reglas de Decisión",
        "routes": "/app/process-suite, /app/circuito-fase3",
        "interconnections_summary": (
            "• [1] Ventas: Orquestación de flujos de aprobación para cotizaciones con descuentos fuera de matriz.\n"
            "• [4] Compras: Autorización secuencial de órdenes de compra según monto y centro de costo.\n"
            "• [16] Process Mining: Suministro del 'modelo ideal diseñado' para contrastar contra el flujo real ejecutado.\n"
            "• [26] Configuración: Gobernanza de permisos y delegación de tareas por ausencia o vacaciones."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [15] en la Gobernanza Operativa",
            "2. Estándar Internacional BPMN 2.0: Eventos, Actividades, Compuertas y Carriles (Pools)",
            "3. Estructura de Pantallas, Lienzo de Diseño Visual y Bandeja de Tareas de Usuario",
            "4. Procedimiento Operativo N° 1: Modelado Gráfico de un Flujo de Aprobación en Diseñador Visual",
            "5. Procedimiento Operativo N° 2: Parametrización de Reglas de Negocio Condicionales en Compuertas",
            "6. Procedimiento Operativo N° 3: Lanzamiento de una Instancia de Proceso desde el ERP",
            "7. Procedimiento Operativo N° 4: Resolución de Tareas Pendientes en la Bandeja Unificada de Aprobaciones",
            "8. Procedimiento Operativo N° 5: Auditoría de Trazabilidad, Tiempos de Ciclo y Monitoreo de Instancias",
            "9. Matriz de Integración con [1] Ventas, [4] Compras, [16] Process Mining y [26] Seguridad",
            "10. Gobernanza de Procesos, Eliminación de Trámites Informales y Cumplimiento Normativo ISO"
        ],
        "executive_summary": (
            "El Módulo [15] Synex Process Suite (BPMN) es el motor de orquestación y digitalización de flujos de trabajo del ERP NyTEX. "
            "Garantiza que las políticas, aprobaciones y procedimientos de la empresa se cumplan de manera obligatoria y digital dentro del sistema, "
            "evitando que las decisiones importantes se tomen 'de palabra', por pasillo o mediante mensajes informales de WhatsApp.\n\n"
            "Permite a los administradores diseñar flujos visuales drag-and-drop bajo estándar BPMN 2.0, asignando responsabilidades "
            "por puesto y escalando aprobaciones cuando un documento supera los límites autorizados."
        ),
        "purpose_detail": (
            "En empresas sin BPM, los trámites se quedan atascados en correos electrónicos olvidados o dependen de firmas en papel. "
            "Synex Process Suite automatiza la ruta de cada solicitud: si una orden de compra en [4] supera los $5,000, el sistema suspende "
            "el envío al proveedor y genera una tarea de aprobación en la bandeja del Director Financiero.\n\n"
            "El usuario recibe una notificación en su teléfono y puede autorizar o rechazar con un solo clic, documentando "
            "la justificación y dejando una huella de auditoría inmutable."
        ),
        "without_module_impact": (
            "Prescindir de Synex Process Suite ocasiona:\n"
            "1. Decisiones corporativas críticas aprobadas informalmente sin registro auditable ni firmas de respaldo.\n"
            "2. Trámites paralizados durante semanas porque nadie sabe en qué escritorio o bandeja se quedó el expediente.\n"
            "3. Incumplimiento de normativas de calidad ISO 9001 y políticas internas de gobierno corporativo.\n"
            "4. Imposibilidad de medir el tiempo real que tarda la organización en autorizar compras, créditos o descuentos."
        ),
        "ecosystem_context": (
            "En la arquitectura de NyTEX Advanced, Process Suite es la capa de gobierno transversal. Envuelve a todos los módulos "
            "transaccionales imponiendo las reglas del juego antes de que cualquier operación crítica se confirme."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO OPERATIVO PROCESS SUITE (BPMN)                             |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  DISPARADOR ERP ➔ [15] EVALUACIÓN REGLAS ➔ [15] BANDEJA APROBADOR ➔ [15] LIBERACIÓN ERP  |\n"
            "|   - Compra > $5,000         - Compuerta condicional   - Visto bueno con firma   - Orden confirmada|\n"
            "|   - Descuento > 15%         - Enrutamiento por rol    - Comentario justificado  - Notificación    |\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La consola de Process Suite (/app/process-suite) cuenta con dos ambientes: el [Diseñador Visual BPMN] (lienzo "
            "interactivo con paleta de elementos BPMN 2.0) y la [Bandeja Unificada de Tareas] (lista de solicitudes pendientes "
            "con semáforo de tiempo de respuesta, botón de Aprobación Rápida y visor del diagrama en vivo resaltando el paso actual)."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["KPI de Procesos", "Fórmula / Indicador", "Objetivo de Gobernanza"],
            "data": [
                ["Tiempo Promedio de Aprobación (SLA)", "Horas desde lanzamiento hasta visto bueno final", "Reducción de tiempos muertos en autorizaciones gerenciales (< 4 horas)"],
                ["Instancias en Tiempo vs Demoradas", "(Casos resueltos en SLA / Total Casos) * 100", "Meta del 95% de trámites aprobados dentro del tiempo límite"],
                ["Procesos Digitalizados Activos", "Count(Flujos BPMN en Ejecución)", "Medición de madurez digital y eliminación del papeleo físico"],
                ["Tasa de Rechazo de Solicitudes", "(Solicitudes Rechazadas / Total Evaluadas) * 100", "Control preventivo de propuestas o compras no viables"]
            ]
        },
        "procedures": [
            {
                "title": "Modelado de Flujo en Diseñador Visual BPMN 2.0",
                "callout": {
                    "title": "ESTÁNDAR MUNDIAL BPMN 2.0",
                    "text": "Los diagramas modelados en NyTEX son totalmente compatibles con motores BPMN internacionales y pueden exportarse en XML estándar.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Se diseña la secuencia lógica de un proceso arrastrando elementos al lienzo interactivo."
                ),
                "steps": [
                    "Hacer clic en [+ NUEVO PROCESO DE NEGOCIO] en la consola de Process Suite.",
                    "Asignar nombre al flujo (ej: 'Aprobación de Órdenes de Compra Mayores').",
                    "Arrastrar un [Evento de Inicio] y vincularlo con el evento disparador de [4] Compras.",
                    "Agregar una [Compuerta Exclusiva (XOR)] con la regla: '¿Monto > $5,000.00?'.",
                    "Definir el carril de 'Aprobación Gerencial' asignando la tarea al rol 'Director de Finanzas'.",
                    "Arrastrar el [Evento de Fin] con la acción de liberar la orden para envío al proveedor.",
                    "Presionar [Validar Sintaxis BPMN] y luego [Publicar Proceso]. Queda activo inmediatamente en el ERP."
                ]
            },
            {
                "title": "Resolución de Tarea en Bandeja Unificada",
                "description": (
                    "El directivo revisa y dictamina las solicitudes pendientes asignadas a su cargo:",
                    "• Consulta el expediente digital completo y los justificantes adjuntos.\n"
                    "• Emite su resolución con sello de firma digital.\n"
                    "• El flujo avanza automáticamente hacia el siguiente responsable o libera la transacción en el ERP."
                ),
                "steps": [
                    "Ingresar a la [Bandeja de Aprobaciones] desde la barra superior del ERP.",
                    "Hacer clic en la solicitud pendiente (ej: 'OC-2026-089 - Compra Maquinaria $12,500').",
                    "Revisar el detalle de partidas, cotizaciones comparativas y disponibilidad presupuestal.",
                    "Hacer clic en [✅ APROBAR] o [❌ RECHAZAR CON OBSERVACIONES].",
                    "Ingresar la firma digital o token de confirmación.",
                    "El sistema notifica al solicitante y actualiza el estado de la transacción en tiempo real."
                ]
            }
        ],
        "governance_text": (
            "Gobernanza inquebrantable: Prohibido omitir compuertas de control. Si un aprobador sale de vacaciones, el sistema "
            "activa la regla de delegación temporal hacia su suplente acreditado, evitando cuellos de botella por ausencia de personas clave."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en BPM", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Usuario Solicitante", "Lanzar Instancias de Flujo, Consultar Avance", "Solo puede ver el estatus de sus propias solicitudes."],
                ["Aprobador Jerárquico", "Dictaminar Tareas Asignadas (Aprobar/Rechazar)", "No puede aprobar solicitudes donde él mismo sea el solicitante."],
                ["Arquitecto de Procesos", "Diseñar, Parametrizar y Publicar Flujos BPMN", "Modifica la estructura lógica de los procesos corporativos."],
                ["Oficial de Cumplimiento", "Auditar Tiempos de Ciclo y Excepciones", "Vigila el cumplimiento de las políticas institucionales."]
            ]
        },
        "golden_rules": (
            "1. Cero trámites verbales: Ninguna compra, crédito o descuento fuera de política procederá sin aprobación BPMN registrada.\n"
            "2. Tiempos máximos de respuesta: Toda tarea debe resolverse antes del vencimiento del SLA (máximo 24 horas hábiles).\n"
            "3. Segregación en aprobaciones: Ningún colaborador puede aprobar sus propias solicitudes de compra o reembolso."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[4] Compras", "Orden supera límite", "[15] Process Suite", "Pone orden en espera y genera tarea de aprobación en bandeja."],
                ["[1] Ventas", "Descuento > límite", "[15] Process Suite", "Congela pedido hasta visto bueno de Dirección Comercial."],
                ["[15] Process Suite", "Aprobación Exitosa", "[4] Compras", "Libera la orden de compra y permite envío al proveedor."],
                ["[15] Process Suite", "Eventos de Flujo", "[16] Process Mining", "Genera huellas digitales (Event Logs) para auditoría de conformidad."]
            ]
        }
    },
    {
        "num": "16",
        "name": "Process Mining (Minería de Procesos)",
        "folder_name": "Modulo 16 NyTEX Process Mining",
        "phase_label": "Fase 3: Advanced (Gobernanza y Procesos)",
        "phase_dir": "Fase 3 Advanced",
        "macro_area": "Área 7: Gobernanza y TI",
        "circuit": "Process Analytics & Conformance",
        "subtitle": "Radiografía en Tiempo Real de Procesos: Ingestión de Event Logs del ERP, Reconstrucción Visual de Flujos Reales vs Diseñados, Detección de Cuellos de Botella y Retrabajos",
        "entities": "Event Logs (Case ID, Activity, Timestamp), Grafos de Proceso, Caminos Críticos, Chequeo de Conformidad y Costos de Retrabajo",
        "routes": "/app/process-mining, /app/circuito-fase3",
        "interconnections_summary": (
            "• [15] Process Suite: Comparación entre el proceso ideal modelado y la ejecución real observada en el ERP.\n"
            "• [1] Ventas / [4] Compras: Análisis del Lead Time real de pedidos y órdenes de compra de punta a punta.\n"
            "• [19] Dashboards: Proyección de métricas de fricción operativa, cuellos de botella y costos por ineficiencia.\n"
            "• [26] Seguridad: Detección de desviaciones de seguridad, saltos de pasos y operaciones irregulares."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [16] Process Mining",
            "2. Diferencia Clave: Process Suite (El Deber Ser) vs Process Mining (La Realidad en Vivo)",
            "3. La Trinidad de los Event Logs: Case ID, Nombre de Actividad y Marca Temporal Criptográfica",
            "4. Procedimiento Operativo N° 1: Ingestión y Filtrado de Logs Transaccionales en Tiempo Real",
            "5. Procedimiento Operativo N° 2: Descubrimiento Automático del Grafo Real de Procesos",
            "6. Procedimiento Operativo N° 3: Identificación de Cuellos de Botella y Tiempos de Espera Ocultos",
            "7. Procedimiento Operativo N° 4: Análisis de Conformidad (Conformance Checking) y Caminos Irregulares",
            "8. Procedimiento Operativo N° 5: Cálculo del Costo Financiero de Retrabajos y Pasos Duplicados",
            "9. Matriz de Integración con [15] Process Suite, [1] Ventas y [4] Compras",
            "10. Auditoría de Eficiencia Operativa, Rediseño de Procesos y Mejora Continua"
        ],
        "executive_summary": (
            "El Módulo [16] NyTEX Process Mining (Minería de Procesos) actúa como una resonancia magnética para la operación empresarial. "
            "Mientras que Process Suite [15] diseña el proceso ideal en el papel, Process Mining lee segundo a segundo cada clic y "
            "transacción registrada en el ERP para reconstruir visualmente cómo se ejecutan REALMENTE los procesos en la práctica.\n\n"
            "Descubre de forma automatizada dónde se retrasan las órdenes, qué usuarios ejecutan pasos duplicados o se saltan "
            "controles, y cuánto dinero le cuesta a la empresa la fricción e ineficiencia operativa."
        ),
        "purpose_detail": (
            "Los directivos suelen preguntarse: '¿Por qué el proceso de compras tarda 18 días si en el manual dice que debe tardar 3?'. "
            "Las auditorías tradicionales tardan meses en responder entrevistando personas. Process Mining lo responde en segundos "
            "analizando los millones de Event Logs generados por el ERP.\n\n"
            "Muestra con líneas rojas de calor las estaciones donde las solicitudes duermen la mayor parte del tiempo, permitiendo "
            "eliminar cuellos de botella con evidencia matemática irrefutable."
        ),
        "without_module_impact": (
            "Prescindir de Process Mining provoca:\n"
            "1. Ceguera ante la ineficiencia: La dirección asume que los manuales se cumplen cuando en realidad se desvían a diario.\n"
            "2. Cuellos de botella invisibles que retrasan entregas y pagos sin saber quién o qué departamento los genera.\n"
            "3. Pérdida millonaria en retrabajos y órdenes canceladas por fricciones internas no diagnosticadas.\n"
            "4. Auditorías operativas costosas y lentas basadas en muestras subjetivas en lugar de la totalidad de los datos."
        ),
        "ecosystem_context": (
            "En la Gobernanza Avanzada, Process Mining es el sensor de control de calidad de la ejecución del negocio. Supervisa "
            "todo el ERP garantizando que la empresa opere con la máxima velocidad y el menor costo transaccional."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO ANALÍTICO DE PROCESS MINING                                |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  ERP EVENT LOGS ➔ [16] MOTOR DE MINERÍA ➔ [16] GRAFO VISUAL ➔ [16] CONFORMANCE CHECK   |\n"
            "|   - Clics y transacciones   - Algoritmo Alpha/Heuristic - Mapa de flujo real   - Desviaciones   |\n"
            "|   - Timestamps exactos      - Detección de esperas      - Rutas de calor rojas - Costo retrabajo|\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La consola de Process Mining (/app/process-mining) despliega el [Explorador de Flujos en Vivo]: un grafo interactivo "
            "con nodos que representan actividades y arcos con el volumen de casos y tiempo de transición. Incorpora selector de los "
            "7 Ciclos de Negocio del ERP (End-to-End, Order-to-Cash O2C, Procure-to-Pay P2P, Plan-to-Produce, Record-to-Report R2R, "
            "Hire-to-Retire H2R y Cash Management & Liquidity CML), filtros encadenados dinámicos por Sede / Rol / Empleado, "
            "exportación CSV consistente por ciclo y panel de KPIs: Tiempo de Ciclo Promedio, Índice de Conformidad (%), Casos con Retrabajo y Costo de Desviaciones ($)."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["KPI de Minería de Procesos", "Fórmula / Indicador", "Objetivo Estratégico"],
            "data": [
                ["Índice de Conformidad (Fitness)", "(Casos que Siguen la Ruta Oficial / Total Casos) * 100", "Meta directiva: superar el 92% de apego al estándar oficial"],
                ["Tiempo de Espera en Cuello de Botella", "Horas promedio que un caso permanece en cola en un nodo", "Identificación y disolución de los puntos de fricción del flujo"],
                ["Tasa de Retrabajo (Rework Rate)", "(Casos con Actividades Repetidas / Total Casos) * 100", "Reducir reprocesos para ahorrar costos de horas-hombre"],
                ["Costo de Ineficiencia Operativa", "Σ (Horas de Demora Injustificada * Costo Hora)", "Monitoreo financiero del impacto del desperdicio de tiempo"]
            ]
        },
        "procedures": [
            {
                "title": "Descubrimiento y Exploración del Grafo Real de Procesos",
                "callout": {
                    "title": "HUELLAS DIGITALES INMUTABLES",
                    "text": "Cada registro analizado proviene de la base de datos transaccional con firma de tiempo milimétrica, impidiendo manipulación de resultados.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El analista de procesos genera la radiografía de un circuito específico (ej: Compras o Facturación)."
                ),
                "steps": [
                    "Seleccionar uno de los 7 Ciclos de Negocio en el selector superior (End-to-End, Order-to-Cash O2C, Procure-to-Pay P2P, Plan-to-Produce, Record-to-Report R2R, Hire-to-Retire H2R o Cash Management & Liquidity CML).",
                    "Aplicar los filtros encadenados de Sede ➔ Rol ➔ Empleado (al elegir una Sede o Rol se filtran automáticamente los roles y colaboradores válidos) y el Rango de Fechas.",
                    "Hacer clic en [🔍 EJECUTAR MINERÍA DE PROCESOS] para renderizar el mapa de flujo interactivo y sus métricas de cuello de botella.",
                    "Ajustar el control deslizante de 'Variantes': desde la ruta principal feliz (Happy Path) hasta las rutas marginales complejas.",
                    "Hacer zoom en los arcos rojos para identificar la transición más lenta del proceso y exportar la bitácora del ciclo seleccionado en CSV."
                ]
            },
            {
                "title": "Auditoría de Conformidad y Detección de Desviaciones",
                "description": (
                    "Comparación matemática entre el modelo BPMN oficial de [15] y la realidad:",
                    "• El sistema resalta en color naranja los casos que saltaron pasos de autorización.\n"
                    "• Lista los usuarios y folios que violaron las reglas de segregación de funciones.\n"
                    "• Emite el reporte de hallazgos para la Dirección General y Auditoría Interna."
                ),
                "steps": [
                    "Hacer clic en la pestaña [Chequeo de Conformidad].",
                    "Seleccionar el modelo de referencia publicado en [15] Process Suite.",
                    "Presionar [Comparar Realidad vs Modelo].",
                    "El sistema identifica las desviaciones: Actividades omitidas, pasos invertidos o aprobaciones puenteadas.",
                    "Descargar la lista de folios con inconformidad para auditoría forense preventiva."
                ]
            }
        ],
        "governance_text": (
            "Transparencia total de la operación: Los informes de Process Mining son herramientas objetivas de mejora continua, "
            "no de persecución de personal. La Dirección utiliza estos diagnósticos para rediseñar procesos ineficientes y capacitar a los equipos."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Minería", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Analista de Procesos", "Ejecutar Descubrimiento, Filtrar Variantes", "Acceso a métricas de flujo sin ver datos confidenciales de nómina."],
                ["Gerente de Operaciones", "Revisar Cuellos de Botella, Ajustar Asignaciones", "Lidera los planes de optimización de capacidad en piso."],
                ["Director General / Auditor", "Auditoría de Conformidad y Costos de Retrabajo", "Supervisión estratégica del rendimiento institucional."]
            ]
        },
        "golden_rules": (
            "1. Decisiones basadas en datos: Prohibido modificar procesos por intuición sin previo diagnóstico en Process Mining.\n"
            "2. Monitoreo mensual de cuellos de botella: Toda reunión mensual de operaciones debe revisar el mapa de calor del mes.\n"
            "3. Tolerancia cero a saltos de control: Cualquier transacción que eluda una compuerta de aprobación debe investigarse de inmediato."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["Todos los Módulos", "Transacción Ejecutada", "[16] Process Mining", "Ingesta Event Log con Case ID, Actividad y Timestamp."],
                ["[15] Process Suite", "Modelo Publicado", "[16] Process Mining", "Sirve como estándar de referencia para chequeo de conformidad."],
                ["[16] Process Mining", "Detección de Cuello Botella", "[19] Dashboards", "Alimenta indicador de alerta temprana a Dirección General."]
            ]
        }
    },
    {
        "num": "19",
        "name": "Dashboards Ejecutivos en Tiempo Real",
        "folder_name": "Modulo 19 NyTEX Dashboards",
        "phase_label": "Fase 3: Advanced (Gobernanza y Procesos)",
        "phase_dir": "Fase 3 Advanced",
        "macro_area": "Área 6: Inteligencia y Analítica",
        "circuit": "Executive Performance Monitoring",
        "subtitle": "Tableros de Control Directivo en Vivo: Métricas Estratégicas 360°, EBITDA, Márgenes, Rotación de Cartera, Cumplimiento de Metas y Visualización Interactiva",
        "entities": "Tarjetas KPI, Gráficos Ejecutivos, Filtros Dinámicos, Indicadores de Desempeño y Alertas de Desviación",
        "routes": "/app/dashboards, /app/circuito-fase3",
        "interconnections_summary": (
            "• [1] Ventas: Seguimiento en vivo de facturación diaria, cumplimiento de cuota y ticket promedio.\n"
            "• [8/9] Finanzas (CxC/CxP): Indicadores de liquidez, antigüedad de cartera vencida y días de pago (DSO / DPO).\n"
            "• [3] Inventario: Monitoreo de valor total inmovilizado, rotación de stock y mermas del periodo.\n"
            "• [12] Contabilidad: Métricas de margen de utilidad bruta, margen operativo y EBITDA en tiempo real."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [19] en la Toma de Decisiones Estratégicas",
            "2. Arquitectura de Visualización en Tiempo Real: Del Dato Operativo al Indicador Directivo",
            "3. Estructura de Pantallas, Selectores de Rol Directivo y Cuadrícula de Widgets",
            "4. Procedimiento Operativo N° 1: Navegación y Personalización del Tablero de Dirección General",
            "5. Procedimiento Operativo N° 2: Análisis Drill-Down (De la Métrica Global a la Factura Individual)",
            "6. Procedimiento Operativo N° 3: Configuración de Alertas Tempranas por Desviación de Umbrales",
            "7. Procedimiento Operativo N° 4: Modo Presentación Ejecutiva para Juntas de Consejo de Administración",
            "8. Procedimiento Operativo N° 5: Exportación de Informes Gráficos Ejecutivos en PDF de Alta Resolución",
            "9. Matriz de Integración con Ventas, Finanzas, Operaciones y Cadena de Suministro",
            "10. Cultura Orientada a Datos (Data-Driven), Privacidad de Indicadores y Mejores Prácticas"
        ],
        "executive_summary": (
            "El Módulo [19] NyTEX Dashboards Ejecutivos consolida en una sola pantalla interactiva el pulso vital de toda la empresa. "
            "Elimina la necesidad de que los directores soliciten reportes impresos o esperen semanas a que los gerentes terminen "
            "de armar presentaciones de diapositivas con datos desfasados.\n\n"
            "Presenta métricas financieras, comerciales y logísticas en tiempo real, permitiendo identificar al instante si las ventas "
            "van según la meta, si la cobranza se retrasó o si los costos de operación superaron el presupuesto autorizado."
        ),
        "purpose_detail": (
            "La Dirección General no tiene tiempo para revisar miles de facturas individuales en [1] Ventas o pólizas en [12] Contabilidad. "
            "Los Dashboards traducen millones de registros en gráficos visuales intuitivos (tacómetros, barras de avance, mapas de calor).\n\n"
            "Gracias a la capacidad de Drill-Down, si un director nota que el margen de ventas cayó en la sucursal norte, hace clic "
            "en la gráfica y desciende nivel por nivel: de sucursal a categoría, de categoría a producto y de producto a la orden "
            "específica que provocó la desviación."
        ),
        "without_module_impact": (
            "Operar sin Dashboards Ejecutivos integrados genera:\n"
            "1. Decisiones directivas basadas en corazonadas o en datos viejos de hace 15 o 30 días.\n"
            "2. Cientos de horas gerenciales desperdiciadas armando presentaciones de PowerPoint a mano cada fin de mes.\n"
            "3. Reacción tardía ante caídas de ventas o problemas de liquidez que se detectan cuando ya es tarde para corregirlos.\n"
            "4. Falta de alineación en los mandos medios al no tener visibilidad clara sobre sus indicadores de desempeño (KPIs)."
        ),
        "ecosystem_context": (
            "En la capa analítica de NyTEX, los Dashboards representan la cabina de mando del avión corporativo. Leen datos de todos "
            "los departamentos y presentan la síntesis estratégica para gobernar el rumbo de la organización."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO DE INTELIGENCIA DIRECTIVA EN VIVO                          |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  TRANSACCIONES ERP ➔ [19] AGREGACIÓN EN MEMORIA ➔ [19] TABLEROS KPI ➔ ACCIÓN DIRECTIVA  |\n"
            "|   - Ventas, Compras, Pagos  - Cálculo de ratios         - Semáforos ejecutivos - Corrección ruta|\n"
            "|   - Cobros, Inventarios     - Actualización milisegundos- Drill-Down analítico - Junta directiva|\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla de Dashboards (/app/dashboards) ofrece selectores por área: [Dirección General], [Comercial], [Financiero] "
            "y [Operaciones]. Los widgets se organizan en tarjetas visuales con valores numéricos grandes, porcentaje de variación "
            "respecto al mes anterior y gráficos de tendencia de 12 meses."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica Ejecutiva", "Fórmula / Indicador", "Objetivo Directivo"],
            "data": [
                ["Margen EBITDA en Vivo", "EBITDA / Ventas Netas * 100", "Control de la rentabilidad operativa antes de intereses e impuestos"],
                ["Cumplimiento de Meta de Venta", "(Venta Acumulada Mes / Meta Presupuesto) * 100", "Seguimiento diario del avance de ingresos comerciales"],
                ["Ciclo de Conversión de Efectivo (CCC)", "DSI + DSO - DPO", "Días que tarda la empresa en recuperar el dinero invertido en operaciones"],
                ["Índice de Salud Financiera", "Score ponderado de Liquidez, Solvencia y Margen", "Visión integral del blindaje patrimonial de la compañía"]
            ]
        },
        "procedures": [
            {
                "title": "Navegación Interactiva y Ejecución de Drill-Down",
                "callout": {
                    "title": "PROFUNDIZACIÓN DE DATOS (DRILL-DOWN)",
                    "text": "Cada gráfico es interactivo. Al hacer clic sobre una barra o segmento del pastel, la pantalla filtra todas las demás métricas al instante.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El directivo analiza una desviación en los ingresos para encontrar su causa raíz."
                ),
                "steps": [
                    "Ingresar a /app/dashboards y seleccionar la vista [Dirección Comercial].",
                    "Observar el gráfico de 'Ventas por Región' y detectar la zona que se encuentra por debajo de la meta.",
                    "Hacer clic sobre la barra de la región afectada; todo el tablero se reconfigura para mostrar solo esa zona.",
                    "Hacer clic en el gráfico de 'Líneas de Producto' para ver qué categoría no se está vendiendo.",
                    "Presionar [Ver Órdenes Asociadas]. El sistema abre el listado de pedidos específicos en [1] Ventas para auditoría."
                ]
            },
            {
                "title": "Modo Presentación Ejecutiva para Juntas de Consejo",
                "description": (
                    "Configuración optimizada de visualización para proyectar en pantallas de sala de juntas:",
                    "• Oculta barras de menú laterales y maximiza los gráficos a pantalla completa.\n"
                    "• Rota automáticamente entre tableros cada 30 segundos si se desea modo monitor.\n"
                    "• Permite exportar el resumen completo en PDF de alta calidad con sello corporativo."
                ),
                "steps": [
                    "Hacer clic en el botón [🖥️ Modo Presentación] en la esquina superior derecha.",
                    "Seleccionar el tema visual (Claro o Corporativo Oscuro para pantallas LED).",
                    "Navegar entre diapositivas interactivas utilizando las flechas del teclado.",
                    "Al finalizar la sesión, hacer clic en [Exportar Informe Ejecutivo PDF] para distribuir la minuta a los consejeros."
                ]
            }
        ],
        "governance_text": (
            "Segregación estricta de métricas confidenciales: Los gerentes de ventas solo pueden ver tableros comerciales, "
            "los de operaciones los de fábrica y logística. Solo la Dirección General y Accionistas tienen visibilidad del EBITDA y utilidades netas."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Nivel Directivo", "Vistas Habilitadas", "Restricciones de Gobernanza"],
            "data": [
                ["Gerente Departamental", "Dashboards Operativos de su Propia Área", "Sin visibilidad de balances consolidados ni utilidades netas."],
                ["Director de Finanzas", "Tableros Financieros, Flujo de Efectivo y Cartera", "Control de solvencia y presupuestos operativos."],
                ["Director General (CEO)", "Acceso Total 360° a Todas las Métricas", "Visibilidad global de todos los centros de costo y holding."],
                ["Miembro del Consejo", "Consola Ejecutiva Consolidada de Rentabilidad", "Vista de alto nivel estratégico sin acceso operativo transaccional."]
            ]
        },
        "golden_rules": (
            "1. Fuente única de verdad: Todos los KPIs provienen directamente de la base transaccional sin modificaciones intermedias.\n"
            "2. Actualización continua: Las métricas deben reflejar transacciones en vivo con desfase menor a 5 segundos.\n"
            "3. Indicadores accionables: Ningún widget figurará en el tablero si la Dirección no puede tomar una decisión operativa sobre él."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[1] Ventas", "Facturación en Caja", "[19] Dashboards", "Actualiza ventas del día y cálculo de ticket promedio."],
                ["[8] CxC", "Cobro Aplicado", "[19] Dashboards", "Actualiza índice de morosidad y saldo de cartera corriente."],
                ["[12] Contabilidad", "Cierre de Póliza", "[19] Dashboards", "Recalcula margen operativo y ratios de EBITDA."],
                ["[17] WMS", "Despacho de Pedido", "[19] Dashboards", "Actualiza indicador de cumplimiento OTIF de entregas."]
            ]
        }
    },
    {
        "num": "20",
        "name": "BI Cubo Multidimensional (OLAP HyperCube)",
        "folder_name": "Modulo 20 NyTEX BI Cubo OLAP",
        "phase_label": "Fase 3: Advanced (Gobernanza y Procesos)",
        "phase_dir": "Fase 3 Advanced",
        "macro_area": "Área 6: Inteligencia y Analítica",
        "circuit": "Multidimensional Analytical Processing",
        "subtitle": "Análisis Analítico Multidimensional en Memoria: Navegación Slice & Dice, Roll-up, Drill-down, Consultas Instantáneas sobre Millones de Registros y Tablas Dinámicas",
        "entities": "Hipercubos OLAP, Dimensiones Analíticas (Tiempo, Sucursal, SKU, Cliente), Medidas (Ventas, Unidades, Margen) y Vistas Guardadas",
        "routes": "/app/cubo-olap, /app/circuito-fase3",
        "interconnections_summary": (
            "• [1] Ventas / [3] Inventarios / [4] Compras: Extracción de hechos históricos para construcción del cubo multidimensional.\n"
            "• [19] Dashboards: Suministro de datos agregados precalculados para acelerar las consultas de los tableros.\n"
            "• [25] Planeación S&OP: Análisis de tendencias históricas multidimensionales para proyecciones de demanda.\n"
            "• [12] Contabilidad: Auditoría analítica de rentabilidad por centro de costo y línea de negocio."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [20] BI Cubo OLAP",
            "2. Arquitectura OLAP en Memoria vs Consultas Relacionales SQL Tradicionales",
            "3. Las Cuatro Operaciones Matemáticas Fundamentales: Slice, Dice, Roll-up y Drill-down",
            "4. Procedimiento Operativo N° 1: Construcción y Navegación de una Matriz Multidimensional",
            "5. Procedimiento Operativo N° 2: Aplicación de Filtros Cruzados (Slice & Dice) en Múltiples Ejes",
            "6. Procedimiento Operativo N° 3: Agrupación Temporal Jerárquica (Año ➔ Trimestre ➔ Mes ➔ Día)",
            "7. Procedimiento Operativo N° 4: Cálculo Dinámico de Márgenes, Contribuciones y Variaciones Porcentuales",
            "8. Procedimiento Operativo N° 5: Guardado de Vistas Analíticas Personalizadas y Exportación Masiva",
            "9. Matriz de Integración con [1] Ventas, [3] Inventario, [19] Dashboards y [25] Planeación S&OP",
            "10. Rendimiento Computacional, Bóveda de Datos Históricos y Gobierno de la Información"
        ],
        "executive_summary": (
            "El Módulo [20] NyTEX BI Cubo OLAP (HyperCube Multidimensional) es el motor analítico de alto rendimiento para responder "
            "preguntas complejas de negocio en milisegundos. Cuando una empresa acumula millones de transacciones de ventas e inventarios, "
            "hacer consultas complejas en la base de datos cotidiana alenta a todo el sistema.\n\n"
            "El Cubo OLAP precalcula en memoria las intersecciones entre Dimensiones (Tiempo, Sucursales, Vendedores, Familias de Productos, "
            "Clientes) y Medidas (Monto de Venta, Costo, Unidades, Margen de Utilidad), permitiendo 'rebanar y girar' los datos como un cubo Rubik."
        ),
        "purpose_detail": (
            "¿Cuánto vendió el vendedor García de la línea de calzado en la sucursal centro durante los viernes de lluvia del año pasado? "
            "En un sistema tradicional esta consulta requeriría horas de programación y alentarían las cajas de cobro. En NyTEX Cubo OLAP "
            "se responde arrastrando 3 campos en una tabla dinámica instantánea.\n\n"
            "Permite a los analistas de negocio explorar patrones de consumo, detectar productos con márgenes decrecientes y encontrar "
            "nichos de mercado altamente rentables que pasan desapercibidos en los reportes planos tradicionales."
        ),
        "without_module_impact": (
            "Carecer del Cubo OLAP genera:\n"
            "1. Bases de datos del ERP colapsadas y cajas lentas cuando los directores ejecutan reportes pesados en horario pico.\n"
            "2. Dependencia absoluta del departamento de TI para crear reportes a medida que tardan semanas en entregarse.\n"
            "3. Incapacidad de cruzar más de dos variables a la vez para entender caídas de rentabilidad.\n"
            "4. Análisis comerciales superficiales basados únicamente en totales generales sin desglose dimensional."
        ),
        "ecosystem_context": (
            "En la analítica de NyTEX, el Cubo OLAP procesa y comprime los datos del Data Warehouse transaccional, "
            "ofreciendo una experiencia de exploración interactiva sin impacto en la base de datos de operaciones cotidianas."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO MULTIDIMENSIONAL OLAP HYPERCUBE                           |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  TABLAS HECHOS ERP ➔ [20] MOTOR OLAP MEMORIA ➔ [20] NAVEGACIÓN SLICE/DICE ➔ EXPORTACIÓN |\n"
            "|   - Millones de ventas       - Dimensiones precalculadas - Giro de ejes multidimensional - Excel pivot|\n"
            "|   - Inventarios y compras    - Respuesta en milisegundos - Drill-down jerárquico         - Modelos S&OP\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla del Cubo OLAP (/app/cubo-olap) presenta una interfaz de tabla dinámica avanzada: panel izquierdo con la lista "
            "de [Dimensiones] (Tiempo, Cliente, Producto, Geografía, Vendedor) y [Medidas] (Venta, Costo, Margen %, Cantidad). "
            "Área central con cuadrículas de Filas, Columnas y Filtros, y matriz de resultados con ordenamiento instantáneo."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica de Cubo OLAP", "Fórmula / Indicador", "Objetivo Analítico"],
            "data": [
                ["Velocidad de Respuesta", "Tiempo de ejecución de consulta multidimensional (< 500 ms)", "Exploración fluida de datos sin esperas frustrantes para los analistas"],
                ["Dimensiones Disponibles", "Count(Ejes Analíticos Parametrizados)", "Capacidad de cruzar variables temporales, geográficas y comerciales"],
                ["Registros Agregados en Memoria", "Millones de transacciones comprimidas en RAM", "Procesamiento de grandes volúmenes de datos históricos"],
                ["Vistas Analíticas Guardadas", "Count(Informes preconfigurados por usuarios)", "Estandarización de consultas estratégicas para comités mensuales"]
            ]
        },
        "procedures": [
            {
                "title": "Construcción de Consulta Multidimensional (Slice & Dice)",
                "callout": {
                    "title": "OPERACIONES MULTIDIMENSIONALES",
                    "text": "Slice: Filtrar por una dimensión específica (ej: Año 2026). Dice: Definir un subcubo con múltiples restricciones (ej: Sucursal Norte + Línea Textil).",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El analista financiero construye un informe cruzado de rentabilidad por categoría y sucursal."
                ),
                "steps": [
                    "Ingresar a /app/cubo-olap y seleccionar el cubo 'Ventas y Rentabilidad Comercial'.",
                    "Arrastrar la dimensión [Familia de Productos] al área de [Filas].",
                    "Arrastrar la dimensión [Sucursal / Tienda] al área de [Columnas].",
                    "Arrastrar las medidas [Monto Venta ($)] y [Margen Bruto (%)] al área de [Valores].",
                    "En el filtro de [Tiempo], seleccionar el último trimestre.",
                    "La matriz se recalcula instantáneamente desplegando los totales y porcentajes cruzados.",
                    "Presionar [Guardar Vista] asignando el nombre 'Rentabilidad por Sucursal Trimestral'."
                ]
            },
            {
                "title": "Ejecución de Roll-Up y Drill-Down Jerárquico",
                "description": (
                    "Navegación por los niveles de agregación de los datos:",
                    "• Roll-up: Agrupar datos detallados en totales superiores (ej: de días a meses, de meses a años).\n"
                    "• Drill-down: Desglosar un total en sus componentes finos (ej: de País a Ciudad, de Ciudad a Tienda).\n"
                    "• Todo mediante iconos [+] y [-] en las cabeceras de la tabla."
                ),
                "steps": [
                    "Ubicar la fila correspondiente al 'Año 2026' en la matriz.",
                    "Hacer clic en el icono [+] al lado del año; se expanden automáticamente los 4 trimestres.",
                    "Hacer clic en [+] del 'Trimestre 3'; se abren los meses Julio, Agosto y Septiembre.",
                    "Hacer doble clic sobre una celda numérica específica para ver el listado de transacciones que componen ese valor."
                ]
            }
        ],
        "governance_text": (
            "Gobernanza analítica: Las consultas del Cubo OLAP se ejecutan sobre réplicas analíticas en memoria para proteger "
            "la base de datos transaccional de producción. La exportación de grandes volúmenes de datos está sujeta a políticas de seguridad."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol Analítico", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Analista de Negocios", "Crear Consultas, Diseñar Vistas Dinámicas", "Acceso a cubos comerciales y de operaciones."],
                ["Controller Financiero", "Acceso a Cubos Contables y Costos de Planta", "Analiza rentabilidad profunda y centros de beneficio."],
                ["Administrador de Datos", "Parametrizar Dimensiones y Hechos de los Cubos", "Optimiza la memoria RAM y frecuencias de refresco."]
            ]
        },
        "golden_rules": (
            "1. Cero impacto en producción: Todas las consultas pesadas deben dirigirse al motor OLAP, jamás a la base transaccional.\n"
            "2. Medidas auditadas: Las fórmulas de margen y utilidad deben coincidir exactamente con las definiciones contables oficiales.\n"
            "3. Seguridad en exportación: Prohibido exportar bases completas de clientes a computadoras personales no corporativas."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[1] Ventas", "Cierre Transaccional", "[20] BI Cubo OLAP", "Sincroniza hechos de ventas al cubo para análisis multidimensional."],
                ["[20] BI Cubo OLAP", "Cálculo de Agregados", "[19] Dashboards", "Alimenta datos precalculados para acelerar gráficos directivos."],
                ["[20] BI Cubo OLAP", "Histórico de Consumos", "[25] Planeación S&OP", "Suministra matrices de estacionalidad para el plan maestro."]
            ]
        }
    },
    {
        "num": "25",
        "name": "Planeación S&OP / MRP II (Demanda & Abastecimiento)",
        "folder_name": "Modulo 25 NyTEX Planeacion S&OP",
        "phase_label": "Fase 3: Advanced (Gobernanza y Procesos)",
        "phase_dir": "Fase 3 Advanced",
        "macro_area": "Área 6: Inteligencia y Analítica",
        "circuit": "Sales & Operations Planning (S&OP)",
        "subtitle": "Alineación Estratégica entre Demanda y Capacidad: Pronóstico Colaborativo de Ventas, Plan Maestro de Producción (MPS), Requerimientos de Materiales (MRP II) y Presupuestos",
        "entities": "Planes S&OP, Planes Maestros de Producción (MPS), Matrices de Requerimiento MRP, Escenarios de Demanda y Capacidad de Planta",
        "routes": "/app/planeacion, /app/circuito-fase3",
        "interconnections_summary": (
            "• [1] Ventas: Captura de la previsión de demanda comercial consensuada (Forecast).\n"
            "• [5] Producción: Generación del Plan Maestro de Producción (MPS) alineado a la capacidad de maquinaria.\n"
            "• [4] Compras: Explosión de requerimientos netos de materia prima a mediano plazo (MRP II).\n"
            "• [12] Contabilidad: Proyección del presupuesto financiero operativo y flujos de egresos futuros."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [25] Planeación S&OP / MRP II",
            "2. El Ciclo Mensual de S&OP: Del Pronóstico Comercial a la Capacidad de Planta",
            "3. Arquitectura del Plan Maestro de Producción (MPS) y la Explosión de Materiales (MRP)",
            "4. Procedimiento Operativo N° 1: Carga y Consenso del Pronóstico de Demanda Comercial",
            "5. Procedimiento Operativo N° 2: Análisis de Capacidad de Fábrica y Centros de Trabajo (Rough-Cut Capacity)",
            "6. Procedimiento Operativo N° 3: Ejecución de la Corrida de MRP II y Cálculo de Requerimientos Netos",
            "7. Procedimiento Operativo N° 4: Simulación de Escenarios 'What-If' (Optimista, Realista, Pesimista)",
            "8. Procedimiento Operativo N° 5: Congelamiento del Plan S&OP y Disparo Automático a Compras y Planta",
            "9. Matriz de Integración con [1] Ventas, [5] Producción, [4] Compras y [12] Contabilidad",
            "10. Gobernanza del Comité S&OP, Disciplina de Cumplimiento y Alineación Corporativa"
        ],
        "executive_summary": (
            "El Módulo [25] NyTEX Planeación S&OP / MRP II es el cerebro estratégico que armoniza la fuerza de ventas con la capacidad "
            "de las fábricas y el presupuesto financiero. Resuelve el conflicto clásico empresarial: Ventas promete entregas imposibles, "
            "Producción fabrica lo que le resulta más fácil y Compras compra tarde y con sobreprecio.\n\n"
            "Establece una mesa de planeación única donde se consensúa un plan maestro de producción y adquisiciones a 3, 6 y 12 meses, "
            "garantizando que la empresa tenga los insumos justos en el momento preciso para cumplir las metas del negocio."
        ),
        "purpose_detail": (
            "El proceso S&OP (Sales & Operations Planning) reúne mensualmente a las direcciones de Ventas, Operaciones y Finanzas. "
            "El módulo parte del pronóstico de ventas, evalúa el inventario actual de [3] y la capacidad de las máquinas en [5] Producción.\n\n"
            "Calcula con precisión matemática cuántas materias primas deberán comprarse en [4] Compras mes a mes para sostener "
            "el crecimiento sin sobredimensionar el capital de trabajo ni caer en paros de fábrica por desabasto."
        ),
        "without_module_impact": (
            "Operar sin planeación integrada S&OP / MRP II ocasiona:\n"
            "1. Conflictos permanentes entre ventas y producción culpándose mutuamente por pedidos no entregados.\n"
            "2. Sobrecostos masivos de producción por turnos extras improvisados de fin de semana para cumplir pedidos urgentes.\n"
            "3. Compras apresuradas de materias primas con precios desfavorables por falta de planeación a mediano plazo.\n"
            "4. Desfase entre el presupuesto financiero de la empresa y la realidad operativa de compras e inventarios."
        ),
        "ecosystem_context": (
            "En la cúspide de la Gobernanza Avanzada, el módulo S&OP / MRP II traduce las metas estratégicas de la Dirección "
            "en órdenes operativas ejecutables para Compras, Producción y Logística."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO INTEGRAL S&OP / MRP II                                     |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  [1] PRONÓSTICO VENTA ➔ [25] ANÁLISIS CAPACIDAD ➔ [25] CORRIDA MRP II ➔ [4/5] EJECUCIÓN |\n"
            "|   - Demanda consensuada     - Capacidad de máquinas     - Requerimientos netos  - Órdenes Compras\n"
            "|   - Estacionalidad mercado  - Horas hombre de planta    - Fechas de compra plan - Programas Planta\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La consola de Planeación (/app/planeacion) presenta la [Matriz de Sincronización S&OP]: cuadrícula mensual con Demanda "
            "Prevista, Capacidad Fabril Disponible, Inventario Proyectado y Necesidades Netas de Abastecimiento. Dispone de simulador "
            "de escenarios 'What-If' y botón de congelamiento del Plan Maestro."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["KPI de Planeación S&OP", "Fórmula / Indicador", "Objetivo Estratégico"],
            "data": [
                ["Precisión del Forecast (FA)", "100% - Error Porcentual Absoluto Medio (MAPE)", "Meta directiva: precisión de pronóstico superior al 85%"],
                ["Utilización de Capacidad Fabril", "(Horas Programadas MPS / Horas Disponibles) * 100", "Equilibrio óptimo entre 75% y 88% de ocupación de planta"],
                ["Cumplimiento del Plan Maestro", "(Producción Real vs Producción Programada) * 100", "Alineación estricta de la fábrica a las necesidades comerciales"],
                ["Cobertura de Requerimientos MRP", "% de Insumos con orden de compra programada", "Garantía de suministro para los próximos 60-90 días"]
            ]
        },
        "procedures": [
            {
                "title": "Carga y Consenso del Pronóstico de Demanda Comercial",
                "callout": {
                    "title": "EL PRONÓSTICO CONSENSUADO",
                    "text": "El plan de demanda no es solo la opinión de ventas: se audita contra el histórico del Cubo OLAP y los modelos predictivos de IA.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Se consolida la expectativa de ventas de los próximos 6 a 12 meses por familia de productos."
                ),
                "steps": [
                    "Ingresar a la pestaña [Demanda Comercial] en /app/planeacion.",
                    "Importar las metas comerciales proyectadas por el equipo de ventas.",
                    "El sistema contrasta la cifra contra la tendencia histórica de [20] Cubo OLAP y el modelo de [24].",
                    "El comité evalúa y ajusta los volúmenes en la sesión mensual de S&OP.",
                    "Hacer clic en [Aprobar Plan de Demanda Consensuado]. Queda fijada la meta de ventas para operaciones."
                ]
            },
            {
                "title": "Ejecución de la Corrida MRP II y Disparo a Compras y Fábrica",
                "description": (
                    "El motor matemático desglosa el plan de demanda en requerimientos exactos:",
                    "• Explota las recetas de materiales (BOM) de todos los productos comprometidos.\n"
                    "• Resta los inventarios actuales de [3] y las órdenes de compra ya colocadas.\n"
                    "• Genera el calendario de órdenes de producción para [5] y órdenes de compra programadas para [4]."
                ),
                "steps": [
                    "Ir a la pestaña [Motor MRP II] y seleccionar el horizonte de planeación (ej: Próximos 6 meses).",
                    "Presionar el botón [⚙ EJECUTAR CORRIDA MRP II].",
                    "El sistema procesa en memoria la demanda contra las listas de materiales y los tiempos de entrega.",
                    "Revisar la matriz de compras sugeridas y la gráfica de ocupación de maquinaria en planta.",
                    "Si no hay cuellos de botella insalvables, presionar [🔒 Congelar Plan Maestro].",
                    "El sistema transfiere automáticamente el programa de trabajo a [5] Producción y el calendario de compras a [4]."
                ]
            }
        ],
        "governance_text": (
            "Gobernanza del Plan Maestro: Una vez congelado el plan S&OP mensual, ninguna orden no contemplada puede entrar a la "
            "fábrica sin autorización expresa del Comité de S&OP (Dirección General, Operaciones y Comercial conjunta)."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Planeación", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Planificador de Demanda", "Cargar Forecast, Modelar Tendencias", "Consolida las previsiones comerciales con el equipo de ventas."],
                ["Planificador Maestro (MPS)", "Ejecutar MRP II, Balancear Cargas de Planta", "Diseña el programa de producción según capacidades."],
                ["Gerente de Cadena Suministro", "Validar Calendario de Compras MRP", "Asegura que los insumos lleguen en las fechas planificadas."],
                ["Comité Directivo S&OP", "Aprobar y Congelar Plan Mensual", "Máxima autoridad de alineación estratégica de la empresa."]
            ]
        },
        "golden_rules": (
            "1. Plan unificado: Solo existe un plan oficial en la empresa; prohibido que cada departamento tenga su propio Excel.\n"
            "2. Horizonte firme inalterable: Los primeros 30 días de producción son intocables para proteger la eficiencia de planta.\n"
            "3. Revisión mensual disciplinada: El ciclo S&OP debe ejecutarse la primera semana de cada mes sin postergación."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[25] Planeación S&OP", "Plan MPS Congelado", "[5] Producción", "Carga el programa maestro de órdenes de trabajo en planta."],
                ["[25] Planeación S&OP", "Corrida MRP II Aprobada", "[4] Compras", "Genera el calendario programado de compras de insumos."],
                ["[25] Planeación S&OP", "Presupuesto Operativo", "[12] Contabilidad", "Alimenta la proyección presupuestal para control de variaciones."]
            ]
        }
    }
]
