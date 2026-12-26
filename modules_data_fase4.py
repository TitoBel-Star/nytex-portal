# -*- coding: utf-8 -*-
"""
Datos Maestros y Procedimientos Operativos: Fase 4 Enterprise (Industria 4.0, Analítica Avanzada e IA)
Módulos: [18] BI y Reportes Financieros, [21] Big Data IoT, [22] Minería de Datos (Machine Learning),
         [23] Asistente Cognitivo IA, [24] Modelos Predictivos y [26] Configuración & Seguridad.
"""

FASE4_MODULES = [
    {
        "num": "18",
        "name": "BI y Reportes Financieros (IFRS / NIIF)",
        "folder_name": "Modulo 18 NyTEX BI y Reportes",
        "phase_label": "Fase 4: Enterprise (Industria 4.0, Analítica Avanzada e IA)",
        "phase_dir": "Fase 4 Enterprise",
        "macro_area": "Área 6: Inteligencia y Analítica / Finanzas",
        "circuit": "Financial Reporting & IFRS Compliance",
        "subtitle": "Generación Paramétrica de Estados Financieros Oficiales: Balance General, Estado de Resultados (P&L), Flujo de Efectivo, Cambios en el Patrimonio y Ratios Financieros bajo Estándares IFRS / NIIF",
        "entities": "Estados Financieros Consolidados, Plantillas de Reporte, Ratios de Rentabilidad/Liquidez, Mapeo NIIF y Certificaciones Contables",
        "routes": "/app/reportes-financieros, /app/circuito-fase4",
        "interconnections_summary": (
            "• [12] Contabilidad Central: Extracción directa de saldos de la Balanza de Comprobación cuadrada.\n"
            "• [10] Tesorería: Alimentación de movimientos de efectivo para el Estado de Flujos por método directo e indirecto.\n"
            "• [11] Activos Fijos: Incorporación de saldos de depreciación acumulada y revaluaciones de bienes de capital.\n"
            "• [19] Dashboards: Suministro de ratios financieros certificados para tableros de junta directiva."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [18] en la Información Financiera Corporativa",
            "2. El Marco Normativo Internacional IFRS / NIIF en la Arquitectura de NyTEX",
            "3. Estructura de Pantallas, Selector de Periodos y Catálogo de Estados Financieros",
            "4. Procedimiento Operativo N° 1: Emisión y Estructuración del Balance General Clasificado",
            "5. Procedimiento Operativo N° 2: Generación del Estado de Resultados (P&L por Función y Naturaleza)",
            "6. Procedimiento Operativo N° 3: Construcción Automática del Estado de Flujos de Efectivo",
            "7. Procedimiento Operativo N° 4: Análisis Automatizado de Ratios Financieros (Liquidez, Solvencia, Rentabilidad)",
            "8. Procedimiento Operativo N° 5: Consolidación Multi-Empresa para Holdings y Exportación a PDF/Excel",
            "9. Matriz de Integración con [12] Contabilidad, [10] Tesorería y [11] Activos Fijos",
            "10. Dictamen Financiero, Auditoría Externa y Buenas Prácticas de Revelación Contable"
        ],
        "executive_summary": (
            "El Módulo [18] NyTEX BI y Reportes Financieros produce los documentos formales, estados contables auditables y "
            "análisis de rentabilidad que exige la banca, los inversionistas, las autoridades tributarias y el Consejo de Administración. "
            "A diferencia de los dashboards operativos (que muestran gráficos rápidos del día a día), este módulo emite estados "
            "financieros rigurosamente estructurados bajo Normas Internacionales de Información Financiera (IFRS / NIIF).\n\n"
            "Automatiza la elaboración del Balance General, Estado de Resultados, Estado de Flujos de Efectivo y Estado de Cambios "
            "en el Patrimonio con un solo clic, eliminando semanas de trabajo manual en hojas de cálculo."
        ),
        "purpose_detail": (
            "Presentar estados financieros ante un banco o auditor externo requiere rigor absoluto: formatos estandarizados, "
            "clasificación exacta entre activo corriente y no corriente, y notas explicativas a los estados contables. "
            "NyTEX BI y Reportes toma los saldos de la Balanza de Comprobación de [12] Contabilidad y los reordena en las plantillas "
            "oficiales NIIF de forma instantánea.\n\n"
            "Incluye un motor de Ratios Financieros que calcula de forma automática el Ratio de Liquidez Corriente, Prueba Ácida, "
            "Apalancamiento Financiero, Retorno sobre Activos (ROA) y Retorno sobre Patrimonio (ROE), acompañando cada ratio con una "
            "interpretación ejecutiva."
        ),
        "without_module_impact": (
            "Carecer de este módulo financiero avanzado ocasiona:\n"
            "1. Demoras de hasta un mes tras el cierre de año para entregar los estados financieros oficiales a los bancos y socios.\n"
            "2. Errores graves de clasificación en el Estado de Flujos de Efectivo por armado manual en Excel.\n"
            "3. Rechazo de solicitudes de crédito bancario por inconsistencias o formatos no apegados a normas IFRS.\n"
            "4. Imposibilidad de consolidar de forma ágil los resultados financieros de grupos empresariales con múltiples empresas."
        ),
        "ecosystem_context": (
            "En la cúspide de la Dirección Financiera, este módulo corona el circuito Record-to-Report, transformando los millones de "
            "asientos transaccionales en la verdad financiera oficial de la organización."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO DE REPORTES FINANCIEROS NIIF                               |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  [12] BALANZA CUADRADA ➔ [18] MAPEO NIIF/IFRS ➔ [18] ESTADOS FINANCIEROS ➔ [18] RATIOS  |\n"
            "|   - Saldos contables        - Reglas de agrupación    - Balance General        - Liquidez, ROE|\n"
            "|   - Cierres fiscales        - Consolidación holding   - Estado Resultados P&L  - Dictamen NIIF |\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla (/app/reportes-financieros) presenta el catálogo de reportes oficiales: [Balance General], [Estado de Resultados], "
            "[Flujo de Efectivo], [Cambios en el Patrimonio] e [Indicadores y Ratios]. Dispone de selector de ejercicio fiscal, "
            "opción de comparativa contra año anterior o contra presupuesto, y botones de exportación formal en PDF corporativo y Excel auditado."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Ratio Financiero Oficial", "Fórmula Estándar", "Interpretación y Benchmark"],
            "data": [
                ["Razón Corriente (Liquidez)", "Activo Corriente / Pasivo Corriente", "Saludable entre 1.5 y 2.2; capacidad de cubrir deudas de corto plazo"],
                ["Prueba Ácida (Quick Ratio)", "(Activo Corriente - Inventarios) / Pasivo Corriente", "Saludable > 1.0; liquidez inmediata sin depender de vender stock"],
                ["Retorno sobre Patrimonio (ROE)", "(Utilidad Neta / Patrimonio Neto) * 100", "Medición de rentabilidad directa sobre el capital de los accionistas"],
                ["Nivel de Endeudamiento", "(Pasivo Total / Activo Total) * 100", "Límite prudencial: no superar el 60% de financiamiento con terceros"]
            ]
        },
        "procedures": [
            {
                "title": "Generación del Balance General Clasificado bajo NIIF",
                "callout": {
                    "title": "CLASIFICACIÓN FINANCIERA NIIF",
                    "text": "Los activos y pasivos se presentan estrictamente ordenados por su grado de liquidez y exigibilidad (Corriente y No Corriente).",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Se emite la fotografía patrimonial oficial de la empresa a una fecha determinada."
                ),
                "steps": [
                    "Seleccionar [Balance General] en la consola de reportes.",
                    "Definir la fecha de corte (ej: 31 de Diciembre de 2026).",
                    "Elegir el tipo de comparativa: 'Contra Periodo Anterior' o 'Contra Presupuesto Anual'.",
                    "Seleccionar el nivel de detalle (Cuentas de Mayor o Subcuentas).",
                    "Presionar [Generar Balance General].",
                    "Verificar la igualdad fundamental: Activo Total = Pasivo Total + Patrimonio Neto.",
                    "Descargar el informe oficial con firmas del Representante Legal, Contador General y Auditor Externo."
                ]
            },
            {
                "title": "Emisión del Estado de Flujos de Efectivo",
                "description": (
                    "Presentación del origen y aplicación del efectivo clasificado en tres actividades:",
                    "1. Actividades de Operación (Cobranza a clientes, pagos a proveedores y nóminas).\n"
                    "2. Actividades de Inversión (Compra o venta de maquinaria, vehículos e infraestructura).\n"
                    "3. Actividades de Financiamiento (Préstamos bancarios, aportes de capital y dividendos)."
                ),
                "steps": [
                    "Seleccionar [Estado de Flujos de Efectivo].",
                    "Elegir el método de presentación: Método Directo o Método Indirecto.",
                    "Definir el periodo mensual o anual a examinar.",
                    "Presionar [Calcular Flujos de Efectivo].",
                    "El sistema verifica que la variación neta de efectivo coincida exactamente con la diferencia de saldos bancarios en [10] Tesorería.",
                    "Exportar a PDF oficial para presentación a instituciones financieras."
                ]
            }
        ],
        "governance_text": (
            "Gobernanza financiera máxima: Los estados financieros solo pueden ser emitidos de periodos con Candado Fiscal aplicado "
            "en [12] Contabilidad, garantizando que ninguna cifra pueda sufrir alteraciones posteriores. Cumplimiento total de NIC 1 y NIIF para PYMES."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol Financiero", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Contador General", "Estructurar Reportes, Validar Mapeo NIIF", "Responsable técnico de la exactitud de las cifras contables."],
                ["Director de Finanzas (CFO)", "Firmar Estados Oficiales, Análisis de Ratios", "Presenta la situación financiera ante el Consejo y Bancos."],
                ["Auditor Externo", "Acceso Total a Hojas de Trabajo y Conciliaciones", "Emite el dictamen independiente sobre los estados financieros."]
            ]
        },
        "golden_rules": (
            "1. Cero discrepancia: El total de activo debe ser exactamente igual a pasivo más capital en centavos.\n"
            "2. Cumplimiento estricto NIIF: Toda presentación oficial debe respetar la nomenclatura y clasificación de normas internacionales.\n"
            "3. Trazabilidad total: Cada renglón de los estados financieros debe desglosarse con un clic hasta su póliza de origen."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[12] Contabilidad", "Cierre de Periodo", "[18] BI y Reportes", "Transfiere saldos de balanza para estructuración de balances NIIF."],
                ["[10] Tesorería", "Conciliación Bancaria", "[18] BI y Reportes", "Alimenta datos de entradas y salidas para el Estado de Flujos."],
                ["[18] BI y Reportes", "Ratios Certificados", "[19] Dashboards", "Proporciona indicadores financieros a los tableros de junta directiva."]
            ]
        }
    },
    {
        "num": "21",
        "name": "Big Data & Telemetría IoT Industrial",
        "folder_name": "Modulo 21 NyTEX Big Data IoT",
        "phase_label": "Fase 4: Enterprise (Industria 4.0, Analítica Avanzada e IA)",
        "phase_dir": "Fase 4 Enterprise",
        "macro_area": "Área 6: Inteligencia y Analítica / Industria 4.0",
        "circuit": "Industrial Internet of Things (IIoT)",
        "subtitle": "Ingestión Masiva de Telemetría en Streaming: Sensores de Maquinaria, Básculas Industriales, GPS de Flota Vehicular, Monitoreo de Temperatura y Bóveda de Datos de Gran Escala",
        "entities": "Dispositivos IoT, Tópicos MQTT / Kafka, Sensores de Temperatura/Vibración, Básculas Conectadas, Tramas de Telemetría y Alarmas en Streaming",
        "routes": "/app/big-data, /app/circuito-fase4",
        "interconnections_summary": (
            "• [5] Producción: Telemetría de RPM, temperatura y vibración de maquinaria pesada para mantenimiento preventivo.\n"
            "• [7] Logística: Datos de geolocalización GPS, velocidad y apertura de puertas de camiones de reparto en ruta.\n"
            "• [17] WMS: Conexión con básculas industriales automáticas en mesas de empaque para validación de peso.\n"
            "• [22] Minería de Datos: Suministro de terabytes de telemetría para entrenamiento de modelos predictivos de falla."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [21] Big Data IoT en la Industria 4.0",
            "2. Arquitectura de Ingestión en Streaming: Protocolos MQTT, WebSockets y Kafka vs Base Relacional",
            "3. Estructura de Pantallas, Mapa Satelital de Dispositivos y Monitor de Telemetría en Vivo",
            "4. Procedimiento Operativo N° 1: Registro, Autenticación y Vinculación de Dispositivos IoT",
            "5. Procedimiento Operativo N° 2: Conexión de Báscula Industrial en WMS para Captura Automática de Peso",
            "6. Procedimiento Operativo N° 3: Monitoreo en Vivo de Sensores de Temperatura en Cadena de Frío",
            "7. Procedimiento Operativo N° 4: Configuración de Reglas de Alerta Inmediata por Desviación de Umbrales",
            "8. Procedimiento Operativo N° 5: Extracción y Consulta de Series Temporales Masivas en el Data Lake",
            "9. Matriz de Integración con [5] Producción, [7] Logística, [17] WMS y [22] Minería de Datos",
            "10. Ciberseguridad IoT, Cifrado de Dispositivos en el Edge y Mantenimiento Predictivo"
        ],
        "executive_summary": (
            "El Módulo [21] NyTEX Big Data IoT convierte al ERP en un sistema ciberfísico capaz de escuchar y dialogar directamente "
            "con las máquinas, vehículos y sensores de la empresa. Procesa cientos de miles de lecturas por segundo provenientes de "
            "sensores de vibración en planta, termómetros en bodegas frías, básculas en mesas de despacho y rastreadores satelitales en camiones.\n\n"
            "Evita que las bases de datos transaccionales se colapsen por el bombardeo continuo de datos técnicos, almacenando la telemetría "
            "en un Data Lake especializado y disparando alarmas instantáneas cuando una máquina se calienta o un camión se desvía de su ruta."
        ),
        "purpose_detail": (
            "Tener muchas filas en una tabla no es Big Data. Big Data es procesar información a velocidades masivas que un motor tradicional "
            "no soportaría. Si 20 camiones envían su posición GPS cada 3 segundos y 50 máquinas reportan sus RPM cada segundo, la base "
            "de datos relacional colapsaría en horas.\n\n"
            "El Módulo [21] utiliza un broker de mensajería ultrarrápido (MQTT/Kafka) que filtra y procesa las señales en tiempo real: "
            "si la temperatura de un contenedor de lácteos sube de 4°C a 7°C, el sistema envía una alerta urgente al teléfono del chofer "
            "y del supervisor de calidad antes de que el producto se arruine."
        ),
        "without_module_impact": (
            "Operar sin el módulo Big Data IoT implica:\n"
            "1. Cero visibilidad física sobre el estado real de la maquinaria hasta que se quema un motor y se detiene la fábrica.\n"
            "2. Pérdidas masivas de mercancía perecedera en tránsito por fallas no detectadas en los equipos de refrigeración.\n"
            "3. Captura manual lenta y propensa a fraudes en las básculas de despacho de bodegas.\n"
            "4. Imposibilidad de aplicar mantenimiento predictivo para prevenir paros no programados de producción."
        ),
        "ecosystem_context": (
            "En la Industria 4.0, Big Data IoT es el sistema nervioso periférico de NyTEX: conecta el mundo físico tangible "
            "de las plantas y carreteras con el cerebro analítico y de toma de decisiones del ERP."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO DE TELEMETRÍA INDUSTRIAL IOT                               |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  SENSORES FÍSICOS ➔ [21] BROKER MQTT/STREAMING ➔ [21] DATA LAKE ➔ [21] ALARMA / ACCIÓN  |\n"
            "|   - Sensores vibración / RPM - Ingestión en milisegundos- Series temporales    - Paro de máquina|\n"
            "|   - GPS camiones y básculas  - Filtrado en el Edge      - Terabytes históricos - Notificación app\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La consola de Big Data IoT (/app/big-data) despliega un mapa satelital interactivo con las unidades vehiculares en ruta, "
            "indicadores de sensores activos, volumen de tramas recibidas por segundo y un osciloscopio digital en tiempo real "
            "que muestra las señales de vibración y temperatura de las máquinas críticas."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica IoT / Big Data", "Fórmula / Indicador", "Objetivo Tecnológico"],
            "data": [
                ["Dispositivos Conectados en Línea", "Count(Sensores y Básculas Activas)", "Monitoreo del 100% de los activos físicos instrumentados"],
                ["Tramas Procesadas por Segundo", "Throughput (Mensajes / segundo)", "Medición de la capacidad de ingesta en tiempo real del broker"],
                ["Latencia de Transmisión Edge-to-Cloud", "Milisegundos desde emisión en sensor hasta procesamiento", "Garantizar alertas críticas en menos de 200 ms"],
                ["Alertas Críticas Atendidas a Tiempo", "(Alarmas Resueltas / Total Alarmas) * 100", "Prevención inmediata de averías mecánicas o pérdidas de carga"]
            ]
        },
        "procedures": [
            {
                "title": "Conexión de Báscula Industrial en Mesas de Empaque WMS",
                "callout": {
                    "title": "CAPTURA CERO ERRORES EN BÁSCULA",
                    "text": "La báscula digital transmite el peso directamente al campo de empaque vía puerto serie/TCP, eliminando el tecleo manual del operario.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "Se vincula la báscula de piso al módulo de WMS mediante el driver IoT integrado."
                ),
                "steps": [
                    "Ingresar a /app/big-data en la sección [Dispositivos Conectados].",
                    "Seleccionar [+ REGISTRAR DISPOSITIVO IOT] y elegir tipo: 'Báscula Industrial'.",
                    "Configurar los parámetros de comunicación (Dirección IP de la báscula, Puerto 9100, Protocolo TCP/IP).",
                    "Vincular el dispositivo con la 'Estación de Empaque 01' de [17] WMS.",
                    "Colocar un peso patrón para calibración; verificar que la lectura en pantalla coincida exactamente con la báscula.",
                    "Presionar [Guardar y Habilitar Dispositivo]. A partir de este momento, el peso se capturará automáticamente al empacar."
                ]
            },
            {
                "title": "Monitoreo de Cadena de Frío y Alerta por Temperatura",
                "description": (
                    "Supervisión continua de la temperatura en cámaras frigoríficas o vehículos:",
                    "• El sensor transmite lecturas cada 30 segundos.\n"
                    "• El motor de reglas evalúa si la temperatura supera el límite superior (+4°C).\n"
                    "• Dispara alerta sonora en cabina y notificación push al encargado de control de calidad."
                ),
                "steps": [
                    "Acceder a la pestaña [Monitor de Cadena de Frío].",
                    "Observar la cuadrícula de contenedores refrigerados con su temperatura actual en vivo.",
                    "Definir el umbral de seguridad: Temperatura Mínima 0°C, Temperatura Máxima 4°C.",
                    "Si una lectura sobrepasa los 4°C durante más de 5 minutos, el indicador se ilumina en rojo intermitente.",
                    "El sistema envía mensaje de alerta urgente vía Telegram/WhatsApp al chofer y al gerente de calidad.",
                    "Se registra el incidente en la bitácora inmutable de trazabilidad sanitaria."
                ]
            }
        ],
        "governance_text": (
            "Seguridad de dispositivos IoT: Todos los sensores y dispositivos conectados utilizan llaves de cifrado TLS 1.3 y "
            "certificados digitales únicos para prevenir ataques de suplantación o inyección maliciosa de datos en la red industrial."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Big Data IoT", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Ingeniero de Automatización", "Registrar Sensores, Calibrar Dispositivos", "Configura parámetros de comunicación en planta."],
                ["Operador de Monitoreo", "Supervisar Tableros en Vivo, Atender Alarmas", "Gestiona la respuesta inmediata a incidentes técnicos."],
                ["Científico de Datos", "Extracción de Series Temporales del Data Lake", "Acceso analítico para entrenamiento de modelos de IA."],
                ["Director de Seguridad TI", "Gestión de Certificados Criptográficos IoT", "Audita la seguridad de la red de dispositivos conectados."]
            ]
        },
        "golden_rules": (
            "1. Calibración periódica: Toda báscula o sensor crítico debe someterse a calibración certificada cada 6 meses.\n"
            "2. Tolerancia cero a fallas de transmisión: Si un sensor crítico pierde comunicación por más de 10 minutos, se genera alerta técnica.\n"
            "3. Almacenamiento desacoplado: La telemetría en bruto jamás debe almacenarse en la base de datos de facturación cotidiana."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[21] Big Data IoT", "Captura Peso Báscula", "[17] WMS", "Rellena automáticamente el peso del bulto en la etiqueta de empaque."],
                ["[21] Big Data IoT", "Alarma Sobrecalentamiento", "[5] Producción", "Sugiere paro preventivo de máquina para evitar rotura de motor."],
                ["[21] Big Data IoT", "Datos de GPS en Ruta", "[7] Logística", "Actualiza la posición en el mapa y la hora estimada de entrega (ETA)."],
                ["[21] Big Data IoT", "Series Temporales", "[22] Minería de Datos", "Alimenta datos de entrenamiento para algoritmos de falla de equipo."]
            ]
        }
    },
    {
        "num": "22",
        "name": "Minería de Datos (Machine Learning & Clustering)",
        "folder_name": "Modulo 22 NyTEX Mineria de Datos",
        "phase_label": "Fase 4: Enterprise (Industria 4.0, Analítica Avanzada e IA)",
        "phase_dir": "Fase 4 Enterprise",
        "macro_area": "Área 6: Inteligencia y Analítica",
        "circuit": "Unsupervised Machine Learning & Discovery",
        "subtitle": "Descubrimiento de Patrones Ocultos en Millones de Transacciones: Segmentación Automática de Clientes (K-Means), Reglas de Asociación de Canasta de Mercado y Detección de Anomalías",
        "entities": "Clústeres de Clientes, Reglas de Asociación (Soporte, Confianza, Lift), Modelos de Machine Learning, Matrices de Afinidad y Anomalías Detectadas",
        "routes": "/app/mineria-datos, /app/circuito-fase4",
        "interconnections_summary": (
            "• [1] Ventas: Aplicación de estrategias de venta cruzada (Cross-selling) basadas en reglas de canasta de mercado.\n"
            "• [2] CRM: Segmentación automática de prospectos y clientes en grupos de afinidad para campañas dirigidas.\n"
            "• [3] Inventarios: Reubicación física de productos en almacén basada en afinidad de compra conjunta.\n"
            "• [12] Contabilidad: Detección algorítmica de pólizas anómalas o atípicas para prevención de fraudes."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [22] Minería de Datos (Data Mining)",
            "2. Diferencia Fundamental: BI (Lo que ya sabemos preguntar) vs Minería de Datos (Lo que no sabíamos que existía)",
            "3. Algoritmos Nativos Integrados: Clustering K-Means, Reglas Apriori y Detección de Valores Atípicos",
            "4. Procedimiento Operativo N° 1: Ejecución de Segmentación de Clientes por Valor y Comportamiento (K-Means)",
            "5. Procedimiento Operativo N° 2: Análisis de Canasta de Mercado (Market Basket) y Recomendación Cruzada",
            "6. Procedimiento Operativo N° 3: Detección Automática de Transacciones Atípicas y Sospecha de Fraude",
            "7. Procedimiento Operativo N° 4: Exportación de Clústeres a CRM para Campañas Comerciales Hiperdirigidas",
            "8. Procedimiento Operativo N° 5: Interpretación de Métricas Matemáticas (Inercia, Silueta, Lift y Confianza)",
            "9. Matriz de Integración con [1] Ventas, [2] CRM, [3] Inventario y [12] Contabilidad",
            "10. Ética en Algoritmos de Machine Learning, Privacidad de Datos y Rentabilidad Comercial"
        ],
        "executive_summary": (
            "El Módulo [22] NyTEX Minería de Datos (Data Mining & Machine Learning) utiliza algoritmos avanzados de aprendizaje no supervisado "
            "para encontrar patrones invisibles al ojo humano en las transacciones de la empresa. Mientras que el Business Intelligence (BI) "
            "responde preguntas que el gerente ya sabe formular ('¿cuánto vendimos en abril?'), la Minería de Datos responde preguntas "
            "que nadie se había formulado todavía.\n\n"
            "Agrupa automáticamente a los clientes en segmentos reales de comportamiento (K-Means), descubre qué productos se compran "
            "juntos de manera no intuitiva (Market Basket Analysis) e identifica pólizas o cobros atípicos para prevenir fraudes internos."
        ),
        "purpose_detail": (
            "Las clasificaciones comerciales tradicionales ('clientes grandes, medianos y chicos') son simplistas. El algoritmo de K-Means "
            "evalúa múltiples dimensiones simultáneamente: frecuencia de compra, ticket promedio, dispersión horaria, margen de contribución "
            "y tasa de devolución, creando clústeres dinámicos de clientes con necesidades similares.\n\n"
            "Asimismo, el análisis de canasta de mercado calcula el 'Lift' de asociación entre artículos: si descubre que los clientes "
            "que compran el SKU-A tienen 4 veces más probabilidad de llevarse el SKU-B, el sistema instruye a Ventas [1] para sugerirlo en "
            "mostrador y a WMS [17] para colocar ambos productos en pasillos contiguos, ahorrando tiempo de picking."
        ),
        "without_module_impact": (
            "Operar sin Minería de Datos implica:\n"
            "1. Campañas de mercadeo genéricas y costosas enviadas a toda la base sin segmentación efectiva.\n"
            "2. Pérdida de millones en oportunidades de venta cruzada por desconocimiento de las afinidades reales de compra.\n"
            "3. Fraudes y anomalías contables que pasan desapercibidos en las auditorías tradicionales por estar diluidos en millones de datos.\n"
            "4. Desventaja competitiva frente a competidores que personalizan sus ofertas mediante algoritmos de inteligencia artificial."
        ),
        "ecosystem_context": (
            "En la capa de Inteligencia de NyTEX Enterprise, la Minería de Datos procesa el histórico transaccional y retroalimenta "
            "a Ventas, CRM y Almacenes con estrategias comerciales optimizadas matemáticamente."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO DE MINERÍA DE DATOS Y APRENDIZAJE                          |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  MILLONES DE VENTAS ➔ [22] ALGORITMO K-MEANS / APRIORI ➔ [22] PATRONES ➔ ACCIÓN EN [1/2]|\n"
            "|   - Transacciones históricas - Clustering multidimensional- Clústeres de clientes- Cross-selling  |\n"
            "|   - Canastas de compra       - Cálculo de Lift y Soporte  - Reglas de asociación - Campañas CRM   |\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla de Minería de Datos (/app/mineria-datos) presenta módulos de análisis: [Segmentación K-Means], "
            "[Canasta de Mercado], [Detección de Anomalías] y [Modelos Entrenados]. Incluye gráficos de dispersión 3D interactivos, "
            "matrices de correlación con mapa de calor y listado de reglas de asociación ordenadas por Lift."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica de Machine Learning", "Fórmula / Indicador", "Objetivo de Negocio"],
            "data": [
                ["Coeficiente de Silueta", "Medición de cohesión y separación de clústeres (-1 a +1)", "Garantizar que los grupos de clientes sean claramente diferenciados (> 0.65)"],
                ["Elevación (Lift de Asociación)", "P(A y B) / (P(A) * P(B))", "Identificar productos cuya compra conjunta es superior al azar (Lift > 1.8)"],
                ["Efectividad de Venta Cruzada", "% de Aceptación de Sugerencias de Canasta", "Incremento directo del ticket promedio en un 15% a 25%"],
                ["Anomalías Detectadas", "Count(Transacciones con Score de Outlier > 3σ)", "Auditoría preventiva de transacciones sospechosas o erróneas"]
            ]
        },
        "procedures": [
            {
                "title": "Ejecución de Segmentación de Clientes con K-Means",
                "callout": {
                    "title": "MÉTODO DEL CODO (ELBOW METHOD)",
                    "text": "El sistema prueba automáticamente de 2 a 10 clústeres y selecciona el valor de K óptimo que minimiza la inercia sin sobreajuste.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El analista clasifica la base total de clientes según su verdadero comportamiento transaccional."
                ),
                "steps": [
                    "Seleccionar la pestaña [Segmentación K-Means] en /app/mineria-datos.",
                    "Elegir las variables a considerar: Frecuencia de Compra, Ticket Promedio, Margen Bruto y Días de Crédito Utilizados.",
                    "Hacer clic en [Calcular K Óptimo y Ejecutar Clustering].",
                    "El sistema procesa en memoria y despliega el gráfico 3D con los clústeres identificados (ej: 'Clientes VIP Rentables', 'Caza-Ofertas de Bajo Margen', 'Ocasionales en Riesgo de Abandono').",
                    "Revisar la ficha de características promedio de cada clúster.",
                    "Hacer clic en [Exportar Clúster a CRM [2]] para activar campañas y ofertas personalizadas a cada grupo."
                ]
            },
            {
                "title": "Análisis de Canasta de Mercado (Market Basket)",
                "description": (
                    "Descubrimiento de qué artículos se compran juntos frecuentemente:",
                    "• El algoritmo Apriori evalúa millones de tickets de venta.\n"
                    "• Identifica reglas del tipo: 'Si el cliente compra Producto X, existe un 78% de probabilidad de que compre Producto Y'.\n"
                    "• Genera sugerencias de venta cruzada automáticas para la pantalla de cobro en [1] Ventas."
                ),
                "steps": [
                    "Ir a la pestaña [Canasta de Mercado y Afinidad].",
                    "Fijar el Soporte Mínimo (ej: 2%) y la Confianza Mínima (ej: 60%).",
                    "Presionar [Generar Reglas de Asociación].",
                    "Ordenar la tabla de resultados por la columna [Lift] (mayor fuerza de correlación).",
                    "Marcar las reglas ganadoras y hacer clic en [Habilitar Sugerencia en Ventas [1]].",
                    "Al momento de cotizar el producto disparador en [1], el sistema sugerirá al vendedor ofrecer el producto asociado."
                ]
            }
        ],
        "governance_text": (
            "Gobernanza de Machine Learning: Los modelos se reentrenan periódicamente (cada 30 días) para evitar la degradación "
            "del modelo por cambios estacionales en el mercado. Todo modelo entrenado queda versionado en el registro de algoritmos."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Minería", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Científico de Datos", "Entrenar Modelos, Ajustar Hiperparámetros", "Evalúa métricas matemáticas y valida calidad de datos."],
                ["Gerente de Mercadeo", "Explorar Clústeres, Diseñar Promociones", "Utiliza los segmentos descubiertos para diseñar estrategias."],
                ["Auditor Forense", "Inspeccionar Transacciones Atípicas / Outliers", "Investiga anomalías operativas o contables detectadas."]
            ]
        },
        "golden_rules": (
            "1. Limpieza de datos previa: Prohibido entrenar algoritmos con datos de prueba o transacciones anuladas.\n"
            "2. Interpretación de negocio obligatoria: Ningún clúster se utilizará comercialmente sin entender la lógica humana detrás de él.\n"
            "3. Reentrenamiento periódico: Los modelos deben actualizarse mensualmente para capturar tendencias emergentes."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[22] Minería Datos", "Reglas de Canasta", "[1] Ventas", "Activa ventana de sugerencia de venta cruzada en caja y cotizaciones."],
                ["[22] Minería Datos", "Clústeres K-Means", "[2] CRM", "Etiqueta prospectos y clientes con su segmento de afinidad real."],
                ["[22] Minería Datos", "Matriz de Afinidad", "[17] WMS", "Sugiere reubicar SKUs con alta compra conjunta en estantes contiguos."]
            ]
        }
    },
    {
        "num": "23",
        "name": "Asistente Cognitivo IA (Copilot Empresarial)",
        "folder_name": "Modulo 23 NyTEX Asistente Cognitivo IA",
        "phase_label": "Fase 4: Enterprise (Industria 4.0, Analítica Avanzada e IA)",
        "phase_dir": "Fase 4 Enterprise",
        "macro_area": "Área 6: Inteligencia y Analítica / Capa Cognitiva",
        "circuit": "Generative AI & Conversational Enterprise Assistant",
        "subtitle": "Asistencia Inteligente en Lenguaje Natural: Consultas Conversacionales sobre Toda la Base del ERP, Redacción Automatizada de Cartas de Cobranza, Síntesis Ejecutivas y Soporte Operativo",
        "entities": "Sesiones de Chat Cognitivo, Prompts Empresariales, Consultas SQL Autogeneradas, Bóvedas de Conocimiento Vectorial (RAG) y Respuestas Auditadas",
        "routes": "/app/asistente-ia, /app/circuito-fase4",
        "interconnections_summary": (
            "• Todos los Módulos del ERP: Acceso de lectura semántica para responder consultas complejas en segundos.\n"
            "• [8] CxC: Redacción asistida de correos personalizados de cobranza según el tono y nivel de morosidad.\n"
            "• [19] Dashboards: Generación automática de resúmenes ejecutivos en texto para juntas de consejo.\n"
            "• [26] Seguridad: Blindaje estricto de permisos (la IA solo responde lo que el usuario tiene autorización de ver)."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [23] Asistente Cognitivo IA",
            "2. Arquitectura de Inteligencia Artificial: Modelos de Lenguaje (LLMs), RAG y Seguridad Empresarial",
            "3. Estructura de Pantallas, Interfaz Conversacional y Biblioteca de Prompts",
            "4. Procedimiento Operativo N° 1: Consulta en Lenguaje Natural sobre Stock, Ventas y Cartera",
            "5. Procedimiento Operativo N° 2: Redacción Asistida de Comunicaciones Oficiales y Cartas de Cobro",
            "6. Procedimiento Operativo N° 3: Generación de Explicaciones Causales de Desviaciones de Costos",
            "7. Procedimiento Operativo N° 4: Uso del Copilot como Tutor de Capacitación para Nuevos Usuarios",
            "8. Procedimiento Operativo N° 5: Auditoría de Consultas, Prevención de Alucinaciones y Verificación de Cifras",
            "9. Matriz de Integración con Todo el Ecosistema Transaccional NyTEX",
            "10. Seguridad de Datos Corporativos, Privacidad de Modelos y Gobernanza de Inteligencia Artificial"
        ],
        "executive_summary": (
            "El Módulo [23] NyTEX Asistente Cognitivo IA es el copiloto inteligente que democratiza el acceso a la información de toda la empresa. "
            "Permite a cualquier usuario —desde el director general hasta un vendedor de mostrador— hacer preguntas complejas en lenguaje "
            "cotidiano ('¿cuáles son los 5 clientes que más nos compran pero más tardan en pagar?') y recibir respuestas exactas, "
            "con tablas y explicaciones claras en segundos, sin necesidad de saber programar consultas SQL ni esperar al equipo de sistemas.\n\n"
            "Incorpora tecnología RAG (Retrieval-Augmented Generation) que consulta la base de datos viva del ERP con estricto respeto "
            "a la seguridad y perfiles de acceso de cada usuario."
        ),
        "purpose_detail": (
            "Muchas decisiones se retrasan porque los directores no saben cómo extraer un dato específico de las pantallas tradicionales. "
            "El Asistente Cognitivo comprende el contexto empresarial: puede analizar el comportamiento de compra de un cliente y redactar "
            "un correo de cobranza persuasivo y elegante para [8] CxC, o resumir las minutas de operaciones para la Dirección General.\n\n"
            "Asimismo, actúa como un tutor 24/7 para el personal nuevo, respondiendo preguntas operativas como '¿cómo aplico una nota "
            "de crédito en Ventas?' y guiando al colaborador paso a paso dentro del ERP."
        ),
        "without_module_impact": (
            "Operar sin Asistente Cognitivo IA ocasiona:\n"
            "1. Saturación continua del departamento de TI con solicitudes de reportes a la medida simples pero repetitivos.\n"
            "2. Lentitud directiva para obtener cifras transversales que requieren cruzar múltiples módulos a la vez.\n"
            "3. Curvas de aprendizaje largas y costosas para capacitar al personal de nuevo ingreso en el uso del ERP.\n"
            "4. Comunicación comercial y de cobranza genérica y fría por falta de personalización inteligente."
        ),
        "ecosystem_context": (
            "Como interfaz conversacional de NyTEX Enterprise, el Asistente Cognitivo se sitúa por encima de todos los módulos, "
            "traduciendo las necesidades del ser humano en consultas precisas al motor del ERP."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO COGNITIVO DEL ASISTENTE IA                                 |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  PROMPT HUMANO ➔ [23] PARSEO SEMÁNTICO ➔ [23] CONSULTA SEGURA ERP ➔ RESPUESTA VERIFICADA |\n"
            "|   - Pregunta en español     - Entendimiento de contexto - Valida permisos de usuario - Cifras exactas |\n"
            "|   - 'Dime las ventas de hoy'- Genera consulta SQL       - Filtra datos confidenciales - Gráficos/Texto|\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla del Asistente (/app/asistente-ia) ofrece una ventana de chat moderna con barra de mensajes interactiva, "
            "tarjetas de sugerencias rápidas ('Resumen de Ventas de Hoy', 'Proveedores por Vencer', 'Artículos sin Rotación'), "
            "panel lateral con historial de conversaciones auditadas y visor de fuentes documentales para verificar de qué tabla "
            "provino cada cifra."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["KPI de Inteligencia Artificial", "Fórmula / Indicador", "Objetivo Operacional"],
            "data": [
                ["Precisión de Respuestas Numéricas", "% de Cifras Coincidentes con la Base Contable (Meta 100%)", "Cero tolerancia a alucinaciones matemáticas o invento de datos"],
                ["Tiempo Promedio de Respuesta", "Segundos transcurridos desde prompt hasta respuesta completa", "Entregar respuestas complejas en menos de 3.5 segundos"],
                ["Tasa de Autoservicio de Información", "(Consultas Resueltas por IA / Total Consultas a TI) * 100", "Reducir la carga de solicitudes simples al equipo de sistemas (> 70%)"],
                ["Satisfacción del Usuario (CSAT)", "Calificación de utilidad de las respuestas (1 a 5 estrellas)", "Superar 4.6 estrellas de satisfacción en las áreas operativas"]
            ]
        },
        "procedures": [
            {
                "title": "Consulta Conversacional y Generación de Informes al Vuelo",
                "callout": {
                    "title": "VERIFICACIÓN TRANSPARENTE DE FUENTES",
                    "text": "Cada respuesta incluye un botón desplegable 'Ver Consulta SQL y Tablas Utilizadas', permitiendo auditar la veracidad del cálculo.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El usuario formula una pregunta analítica compleja en lenguaje natural."
                ),
                "steps": [
                    "Abrir la consola del Asistente Cognitivo (/app/asistente-ia).",
                    "Escribir en la barra de diálogo: 'Muéstrame los 10 productos con mayor margen de ganancia que tengan más de 100 unidades en bodega'.",
                    "Presionar [Enviar].",
                    "La IA interpreta la intención, valida los permisos del usuario, ejecuta la consulta cruzada entre [1] Ventas y [3] Inventario.",
                    "En pantalla se despliega una tabla formateada con Código, Nombre, Existencia, Costo, Precio de Venta y Margen %.",
                    "El usuario puede pulsar [Exportar a Excel] o [Graficar Resultados] directamente en el chat."
                ]
            },
            {
                "title": "Redacción Asistida de Cartas de Cobranza Personalizadas",
                "description": (
                    "Apoyo al área de Cuentas por Cobrar [8] para gestionar cobros con diplomacia y firmeza:",
                    "• La IA revisa el historial del cliente y el nivel de días de retraso.\n"
                    "• Redacta una carta personalizada citando los números de factura y fechas exactas.\n"
                    "• El gestor de cobranza solo revisa, aprueba y envía con un clic."
                ),
                "steps": [
                    "En la ficha de un cliente con saldo vencido en [8] CxC, presionar el icono [🤖 Redactar Carta con IA].",
                    "Seleccionar el tono deseado: 'Recordatorio Amable', 'Segundo Aviso Formal' o 'Requerimiento Legal Previo'.",
                    "El Asistente genera el texto completo citando los folios de factura, montos exactos y cuentas bancarias para depósito.",
                    "El gestor edita cualquier detalle si lo considera necesario y presiona [Enviar por Correo al Cliente].",
                    "Queda registrada la gestión en la bitácora del cliente."
                ]
            }
        ],
        "governance_text": (
            "Privacidad corporativa blindada: Ningún dato de la empresa sale a servidores públicos ni se utiliza para entrenar "
            "modelos externos. Las credenciales del usuario limitan lo que la IA puede revelar: un vendedor nunca podrá pedir sueldos "
            "de directores ni márgenes confidenciales."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol de Usuario", "Alcance del Asistente IA", "Restricciones de Seguridad"],
            "data": [
                ["Vendedor / Asesor", "Consultas de Stock, Precios, Sus Propias Ventas", "Bloqueado para consultar balances o información de nómina."],
                ["Comprador / Logístico", "Consultas de Proveedores, Envíos y Tiempos", "Acceso a su ámbito operativo sin visibilidad financiera global."],
                ["Director General (CEO)", "Acceso Total a Todas las Bóvedas de Datos", "Visibilidad estratégica integral de la corporación."],
                ["Auditor de IA", "Inspeccionar Historial Completo de Prompts", "Audita que no haya consultas inapropiadas o filtración de datos."]
            ]
        },
        "golden_rules": (
            "1. Cero datos confidenciales hacia afuera: La infraestructura de IA opera bajo instancias privadas dedicadas seguras.\n"
            "2. Validación humana final: Toda comunicación formal o decisión económica generada por IA debe ser aprobada por un ser humano.\n"
            "3. Auditoría inmutable de prompts: Toda pregunta formulada a la IA queda registrada en el log de seguridad del ERP."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["Todos los Módulos", "Consulta en Lenguaje Natural", "[23] Asistente Cognitivo IA", "Traduce preguntas a consultas internas y devuelve datos estructurados."],
                ["[23] Asistente IA", "Redacción Aprobada", "[8] CxC", "Envía correo de cobro con folios exactos de facturas vencidas."],
                ["[23] Asistente IA", "Síntesis de Cierre", "[19] Dashboards", "Genera el texto explicativo para el informe directivo mensual."]
            ]
        }
    },
    {
        "num": "24",
        "name": "Modelos Predictivos (Riesgo y Demanda)",
        "folder_name": "Modulo 24 NyTEX Modelos Predictivos",
        "phase_label": "Fase 4: Enterprise (Industria 4.0, Analítica Avanzada e IA)",
        "phase_dir": "Fase 4 Enterprise",
        "macro_area": "Área 6: Inteligencia y Analítica",
        "circuit": "Predictive Modeling & Credit Risk Scoring",
        "subtitle": "Modelos Matemáticos y Estadísticos Avanzados: Pronóstico de Demanda Estacional (ARIMA / Prophet), Calificación de Riesgo Crediticio (Logit / XGBoost) y Prevención de Fuga de Clientes (Churn)",
        "entities": "Modelos de Regresión, Curvas ROC / AUC, Probabilidad de Incumplimiento (PD), Pérdida Esperada, Coeficientes y Pronósticos Temporales",
        "routes": "/app/modelos-predictivos, /app/circuito-fase4",
        "interconnections_summary": (
            "• [1] Ventas: Alerta temprana de probabilidad de abandono de clientes (Churn Prevention).\n"
            "• [8] CxC: Asignación automática de Scoring Crediticio y cálculo de probabilidad de mora antes de otorgar crédito.\n"
            "• [4.1] ROP Inteligente: Inyección de proyecciones estacionales para ajustar umbrales de reorden.\n"
            "• [25] Planeación S&OP: Base cuantitativa científica para el plan maestro de demanda a mediano plazo."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [24] Modelos Predictivos",
            "2. Arquitectura Matemática: De los Datos del Pasado al Pronóstico Probabilístico del Futuro",
            "3. Submotor 1: Modelado de Series de Tiempo para Pronóstico de Demanda (ARIMA, Holt-Winters, Prophet)",
            "4. Submotor 2: Modelos de Clasificación Binaria para Riesgo Crediticio (Regresión Logística / XGBoost)",
            "5. Estructura de Pantallas, Consola de Modelado y Tableros de Precisión (Curvas ROC y AUC)",
            "6. Procedimiento Operativo N° 1: Simulación de Riesgo Crediticio de un Nuevo Cliente en CxC [8]",
            "7. Procedimiento Operativo N° 2: Generación del Pronóstico de Demanda Estacional para los Próximos 12 Meses",
            "8. Procedimiento Operativo N° 3: Identificación de Clientes en Riesgo de Abandono (Alerta Temprana de Churn)",
            "9. Matriz de Integración con [1] Ventas, [8] CxC, [4.1] ROP y [25] Planeación S&OP",
            "10. Validación de Modelos, Backtesting, Gobierno de Riesgos y Cumplimiento Normativo"
        ],
        "executive_summary": (
            "El Módulo [24] NyTEX Modelos Predictivos transforma al ERP de un sistema que solo mira el pasado ('¿qué pasó?') a una "
            "plataforma que se anticipa con rigor probabilístico al futuro ('¿qué va a pasar y con qué probabilidad?'). Integra dos "
            "submotores matemáticos especializados: pronóstico de demanda estacional y calificación de riesgo crediticio.\n\n"
            "Permite blindar las cuentas por cobrar al predecir la probabilidad de que un cliente no pague antes de entregarle mercancía, "
            "y calcula la demanda futura de productos considerando estacionalidad, inflación y tendencias del mercado."
        ),
        "purpose_detail": (
            "Otorgar crédito a ciegas genera pérdidas millonarias por cartera incobrable. El submotor de riesgo de NyTEX evalúa el historial "
            "de pagos, tamaño de empresa, razón social y variables macroeconómicas mediante un modelo de regresión logística, asignando "
            "una Probabilidad de Incumplimiento (Default Probability) de 0% a 100% y sugiriendo el límite de crédito seguro.\n\n"
            "En la parte de demanda, descompone las ventas pasadas en tres vectores: Tendencia de largo plazo, Estacionalidad periódica "
            "y Variaciones aleatorias, proyectando el consumo de cada producto con intervalos de confianza del 95%."
        ),
        "without_module_impact": (
            "Operar sin modelos predictivos ocasiona:\n"
            "1. Pérdidas recurrentes por otorgar crédito a clientes que el sistema pudo haber predicho que caerían en moratoria.\n"
            "2. Pronósticos de compra basados en el 'mes pasado' que fallan estrepitosamente en temporadas altas o bajas.\n"
            "3. Fuga silenciosa de clientes importantes sin que la fuerza de ventas lo detecte a tiempo para retenerlos.\n"
            "4. Incumplimiento de las directrices de provisiones de cartera bajo la norma contable IFRS 9 (Pérdida Crediticia Esperada)."
        ),
        "ecosystem_context": (
            "En la vanguardia analítica de NyTEX Enterprise, los Modelos Predictivos alimentan tanto a la gestión de riesgo en Finanzas "
            "como a la optimización de compras y producción en la Cadena de Suministro."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO DE MODELADO PREDICTIVO                                     |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  HISTÓRICO TRANSACCIONAL ➔ [24] BACKTESTING Y FIT ➔ [24] SCORING / PROYECCIÓN ➔ ACCIÓN   |\n"
            "|   - 36 meses de ventas      - Regresión Logística/Prophet - Probabilidad Mora (PD %) - Límite seguro|\n"
            "|   - Historial de cobranza   - Validación Curva ROC/AUC    - Demanda proyectada (un)  - ROP dinámico |\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La pantalla (/app/modelos-predictivos) presenta dos consolas independientes: [Simulador de Riesgo Crediticio] (evaluador "
            "interactivo de clientes con semáforo de riesgo y cálculo de Pérdida Esperada) y [Pronóstico de Demanda Temporal] "
            "(gráficas de abanico con proyecciones a 12 meses y bandas de incertidumbre superior e inferior)."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica Predictiva", "Fórmula / Indicador", "Objetivo Metodológico"],
            "data": [
                ["Área Bajo la Curva (AUC / ROC)", "Capacidad de discriminación del modelo crediticio (0.5 a 1.0)", "Meta > 0.82; excelente capacidad para separar clientes cumplidores de morosos"],
                ["Error de Pronóstico (RMSE / MAPE)", "Root Mean Square Error / Desviación de unidades", "Minimizar la brecha entre la demanda prevista y la demanda real (< 12%)"],
                ["Pérdida Crediticia Esperada (ECL)", "Probabilidad Incumplimiento * Exposición * Severidad", "Cumplimiento normativo IFRS 9 para reservas contables preventivas"],
                ["Efectividad de Retención (Churn)", "% de Clientes en Riesgo Salvados tras Alerta", "Retener al menos el 40% de los clientes en riesgo de abandono"]
            ]
        },
        "procedures": [
            {
                "title": "Evaluación de Riesgo Crediticio de Cliente en CxC [8]",
                "callout": {
                    "title": "SCORING AUTOMÁTICO EN MILISEGUNDOS",
                    "text": "El modelo calcula la probabilidad matemática de que el cliente incumpla sus pagos en los próximos 90 días.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El analista de crédito evalúa a un solicitante antes de autorizar una línea a 30 o 60 días."
                ),
                "steps": [
                    "Seleccionar la consola [Riesgo Crediticio] en /app/modelos-predictivos.",
                    "Elegir el cliente a evaluar del catálogo de [6] Business Partners.",
                    "El sistema absorbe automáticamente sus variables: Antigüedad comercial, Días promedio de mora histórica, Frecuencia de compra y Monto solicitado.",
                    "Hacer clic en [⚙ EVALUAR SCORE PREDICTIVO].",
                    "El motor despliega el Score de Riesgo (ej: 780 / 1000 - Riesgo Bajo) y la Probabilidad de Incumplimiento (3.2%).",
                    "Recomienda el Límite de Crédito Seguro sugerido (ej: hasta $35,000.00).",
                    "Presionar [Aplicar Límite en Ficha del Cliente]; se actualiza el parámetro en [8] CxC."
                ]
            },
            {
                "title": "Generación de Pronóstico de Demanda Estacional",
                "description": (
                    "Proyección de ventas futuras para familias de productos:",
                    "• El modelo Prophet descompone el histórico de ventas de los últimos 3 años.\n"
                    "• Detecta picos estacionales de fin de año o temporadas específicas.\n"
                    "• Exporta la demanda esperada hacia [25] Planeación S&OP y [4.1] ROP Inteligente."
                ),
                "steps": [
                    "Acceder a la pestaña [Pronóstico de Demanda].",
                    "Seleccionar la Familia de Productos o el SKU específico a proyectar.",
                    "Fijar el horizonte temporal (ej: 12 meses adelante).",
                    "Presionar [Generar Curva de Proyección].",
                    "Observar la gráfica con la línea central esperada y las bandas de confianza del 95%.",
                    "Hacer clic en [Inyectar Pronóstico a S&OP [25]]; los volúmenes quedan cargados para la corrida de compras y producción."
                ]
            }
        ],
        "governance_text": (
            "Gobernanza de Modelos de Riesgo: Los algoritmos no pueden ser 'cajas negras'. Todo modelo predictivo debe documentar "
            "sus coeficientes y variables explicativas para cumplir con auditorías de riesgo y normativas bancarias/financieras."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol en Modelos", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Actuario / Científico de Riesgo", "Calibrar Modelos, Evaluar Curvas ROC", "Valida que los modelos no contengan sesgos indebidos."],
                ["Comité de Crédito", "Consultar Scores, Fijar Líneas de Financiamiento", "Toma decisiones fundamentadas en el scoring predictivo."],
                ["Director de Finanzas", "Aprobar Matrices de Pérdida Esperada NIIF 9", "Garantiza las reservas contables para insolvencias."]
            ]
        },
        "golden_rules": (
            "1. Backtesting riguroso: Todo nuevo modelo debe validarse contra datos históricos ciegos antes de entrar a producción.\n"
            "2. Score obligatorio en ventas a crédito: Prohibido otorgar líneas mayores a $10,000 sin dictamen del modelo predictivo.\n"
            "3. Actualización de coeficientes: Los modelos de demanda deben recalibrarse al menos una vez al año tras el cierre fiscal."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[24] Modelos Predictivos", "Score Crediticio Calculado", "[8] CxC", "Fija el cupo de crédito seguro y activa bloqueo si el riesgo es alto."],
                ["[24] Modelos Predictivos", "Proyección Estacional", "[4.1] ROP", "Ajusta preventivamente los stocks de seguridad antes de temporada alta."],
                ["[24] Modelos Predictivos", "Demanda Consensuada", "[25] Planeación S&OP", "Alimenta la matriz de demanda para la corrida del plan maestro MPS."]
            ]
        }
    },
    {
        "num": "26",
        "name": "Configuración del Sistema & Seguridad",
        "folder_name": "Modulo 26 NyTEX Configuracion",
        "phase_label": "Fase 4: Enterprise (Industria 4.0, Analítica Avanzada e IA)",
        "phase_dir": "Fase 4 Enterprise",
        "macro_area": "Área 7: Gobernanza y TI",
        "circuit": "Security, Governance & Multi-Entity Administration",
        "subtitle": "Consola Central de Gobernanza y Ciberseguridad: Arquitectura Multi-Empresa, Control de Acceso RBAC, Autenticación 2FA, Bitácora Inmutable (Audit Trail) y Localización Fiscal",
        "entities": "Usuarios, Roles y Permisos (RBAC), Empresas del Holding, Sucursales, Políticas de Contraseñas, Sesiones Activas y Bitácora de Auditoría",
        "routes": "/app/seguridad, /app/circuito-fase4",
        "interconnections_summary": (
            "• Todos los 26 Módulos del ERP: Gobernanza transversal de autenticación, control de permisos y auditoría de eventos.\n"
            "• [12] Contabilidad / [1] Ventas / [3] Inventario: Configuración de parámetros fiscales, monedas de operación, tipos de cambio y política corporativa persistente '⚠️ Permitir Facturar SKUs en Negativo (Sin Existencias)' sincronizada en tiempo real.\n"
            "• [13] RRHH: Vinculación de usuarios del sistema con colaboradores activos en nómina.\n"
            "• [15] Process Suite: Definición de la jerarquía de puestos para delegaciones y suplencias de aprobación."
        ),
        "toc": [
            "1. Definición, Objetivos y Función del Módulo [26] como Núcleo de Gobernanza de TI",
            "2. Arquitectura de Ciberseguridad y Modelo de Control de Acceso Basado en Roles (RBAC)",
            "3. Configuración Multi-Empresa y Multi-Moneda para Grupos Corporativos y Holdings",
            "4. Procedimiento Operativo N° 1: Creación de Usuarios, Asignación de Roles y Políticas de Doble Factor (2FA)",
            "5. Procedimiento Operativo N° 2: Definición Granular de Permisos por Botón, Menú y Campo de Datos",
            "6. Procedimiento Operativo N° 3: Parametrización de Localización Fiscal y Régimen Tributario Regional",
            "7. Procedimiento Operativo N° 4: Consulta, Filtrado y Auditoría Forense de la Bitácora Inmutable (Audit Trail)",
            "8. Procedimiento Operativo N° 5: Bloqueo de Sesiones Sospechosas, Restricción por IP y Cierre Forzoso",
            "9. Matriz de Integración Universal con Todo el Ecosistema NyTEX",
            "10. Cumplimiento de Estándares Internacionales ISO 27001, SOC 2 y Protección Patrimonial de TI"
        ],
        "executive_summary": (
            "El Módulo [26] NyTEX Configuración del Sistema & Seguridad es el centro de comando de TI y gobernanza de todo el ERP. "
            "Establece las 'leyes de la física' y los controles de ciberseguridad bajo los cuales operan los demás 25 módulos. "
            "Permite administrar estructuras multi-empresa (holdings con múltiples razones sociales compartiendo un mismo catálogo), "
            "políticas cambiarias multimoneda y el modelo de control de acceso RBAC más estricto del mercado.\n\n"
            "Registra de forma inmutable cada inicio de sesión, cambio de precio, anulación o modificación de datos en una bitácora "
            "forense que nadie —ni siquiera los administradores— puede borrar o alterar."
        ),
        "purpose_detail": (
            "La seguridad empresarial no consiste solo en poner contraseñas: se trata de garantizar que el cajero no pueda ver los costos "
            "de compra, que el vendedor no pueda modificar precios sin permiso, y que nadie pueda exportar bases de datos desde fuera "
            "de las oficinas de la empresa. NyTEX Seguridad permite restringir accesos por dirección IP autorizada y horarios laborales.\n\n"
            "Asimismo, si ocurre una fuga de información o una alteración de saldos, el Audit Trail identifica en milisegundos "
            "quién fue el usuario, desde qué máquina se conectó, qué dato modificó y cómo estaba el valor antes y después del cambio."
        ),
        "without_module_impact": (
            "Prescindir de la consola de configuración y seguridad avanzada produce:\n"
            "1. Desastres de seguridad: Empleados con permisos excesivos robando información confidencial de clientes y márgenes.\n"
            "2. Hackeos y accesos no autorizados por falta de autenticación de dos factores (2FA) y políticas de contraseñas débiles.\n"
            "3. Imposibilidad de administrar varias razones sociales sin tener que comprar sistemas separados y duplicar catálogos.\n"
            "4. Cero capacidad de investigación forense ante sospechas de fraude interno por falta de bitácora inmutable de eventos."
        ),
        "ecosystem_context": (
            "Como cimiento y escudo protector de NyTEX Enterprise, este módulo garantiza la integridad, confidencialidad "
            "y disponibilidad permanente de todos los datos transaccionales de la organización."
        ),
        "circuit_diagram": (
            "+-----------------------------------------------------------------------------------------+\n"
            "|                     CIRCUITO DE CIBERSEGURIDAD Y GOBERNANZA                             |\n"
            "+-----------------------------------------------------------------------------------------+\n"
            "|  LOGIN USUARIO ➔ [26] AUTENTICACIÓN 2FA ➔ [26] PERMISOS RBAC ➔ [26] AUDIT TRAIL FORENSE |\n"
            "|   - Usuario y contraseña    - Token temporal móvil    - Permisos granulares   - Registro inmutable|\n"
            "|   - Validación IP / Horario - Verificación identidad  - Pantallas autorizadas - Antes y después   |\n"
            "+-----------------------------------------------------------------------------------------+"
        ),
        "screen_structure": (
            "La consola de Seguridad y Configuración (/app/configuracion y /app/seguridad) presenta tarjetas de control: Usuarios Activos en el Sistema, "
            "Intentos de Acceso Fallidos Hoy, Sesiones Conectadas en Vivo y Eventos Auditados en las Últimas 24 Horas. "
            "Incluye pestañas: [Localización Fiscal y Divisas / Parámetros Operativos] (donde reside el interruptor persistente '⚠️ Permitir Facturar SKUs en Negativo (Sin Existencias)' sincronizado con [1] Ventas y [3] Inventario), [Usuarios y Roles], [Empresas del Holding], [Políticas de Acceso] y [Audit Trail Forense]."
        ),
        "kpi_table": {
            "widths": [2.2, 1.8, 2.5],
            "headers": ["Métrica de Ciberseguridad", "Fórmula / Indicador", "Objetivo de Seguridad"],
            "data": [
                ["Adopción de Doble Factor (2FA)", "(Usuarios con 2FA Activo / Total Usuarios) * 100", "Meta directiva: 100% obligatorio para directivos, compras y finanzas"],
                ["Intentos Fallidos de Acceso", "Count(Logins rechazados en últimas 24h)", "Detección inmediata de ataques de fuerza bruta o suplantación"],
                ["Usuarios con Permisos Huérfanos", "Count(Cuentas activas de empleados dados de baja)", "Meta 0%; revocación inmediata coordinada con [13] RRHH"],
                ["Eventos de Auditoría Registrados", "Millones de logs inmutables almacenados", "Garantía de trazabilidad forense para auditorías internacionales"]
            ]
        },
        "procedures": [
            {
                "title": "Creación de Usuario, Asignación de Rol y Activación de 2FA",
                "callout": {
                    "title": "PRINCIPIO DEL MENOR PRIVILEGIO",
                    "text": "Cada usuario debe recibir únicamente los permisos estrictamente indispensables para desempeñar su puesto de trabajo.",
                    "bg": "F0FDF4", "border": "10B981"
                },
                "description": (
                    "El oficial de seguridad da de alta una cuenta corporativa vinculada a un empleado de [13] RRHH."
                ),
                "steps": [
                    "Hacer clic en [+ NUEVO USUARIO DEL SISTEMA] en /app/seguridad.",
                    "Vincular con el Colaborador registrado en [13] RRHH para asociar la identidad física.",
                    "Definir el Nombre de Usuario y Correo Electrónico Institucional.",
                    "Asignar el Rol Operativo (ej: 'Vendedor Senior', 'Contador General', 'Auditor').",
                    "Marcar la casilla [x] Obligatorio Doble Factor de Autenticación (Google Authenticator / SMS).",
                    "Establecer la política de horario permitido (ej: Lunes a Viernes de 07:00 a 19:00).",
                    "Presionar [Generar Credenciales y Enviar Enlace Seguro]. El usuario configurará su contraseña en su primer acceso."
                ]
            },
            {
                "title": "Consulta y Auditoría Forense en la Bitácora Inmutable (Audit Trail)",
                "description": (
                    "Investigación detallada de cambios en registros críticos (precios, pólizas o inventarios):",
                    "• La bitácora captura Usuario, IP, Fecha/Hora exacta, Módulo, Acción y Valores Anteriores/Nuevos.\n"
                    "• Permite reconstruir cualquier alteración sospechosa con valor probatorio legal."
                ),
                "steps": [
                    "Seleccionar la pestaña [Audit Trail Forense].",
                    "Filtrar por Módulo (ej: [1] Ventas), Acción (ej: 'Modificación de Precio') o Usuario sospechoso.",
                    "Definir el rango de fechas a investigar.",
                    "Hacer clic sobre el evento auditado para abrir la vista comparativa 'Diff'.",
                    "Observar el cambio: Campo 'Precio_Unitario', Valor Anterior: '$150.00', Valor Nuevo: '$100.00', Autorizó: 'Supervisor López'.",
                    "Exportar el acta de auditoría forense con firma criptográfica del sistema para el comité disciplinario."
                ]
            }
        ],
        "governance_text": (
            "Gobernanza absoluta: La bitácora de auditoría reside en una partición de solo lectura (WORM — Write Once, Read Many). "
            "Ningún usuario, incluyendo el Director de TI o el Superadministrador, tiene permisos técnicos para borrar renglones del log."
        ),
        "rbac_table": {
            "widths": [1.8, 1.6, 3.1],
            "headers": ["Rol de TI", "Permisos Operativos", "Restricciones de Gobernanza"],
            "data": [
                ["Administrador de Seguridad", "Crear Cuentas, Asignar Roles, Gestionar 2FA", "No puede realizar transacciones comerciales ni contables."],
                ["Oficial de Cumplimiento", "Auditoría Total de Bitácoras Forenses", "Inspecciona el apego a políticas de seguridad sin editar datos."],
                ["Director de TI (CTO)", "Configurar Parámetros Multi-Empresa y Servidores", "Máxima responsabilidad técnica sobre la infraestructura."],
                ["Auditor Externo", "Certificar Inmutabilidad de Logs (ISO / SOC 2)", "Valida la integridad de las defensas y controles internos."]
            ]
        },
        "golden_rules": (
            "1. Cero contraseñas compartidas: Prohibido que dos colaboradores utilicen la misma cuenta de usuario del ERP.\n"
            "2. Bloqueo inmediato tras baja: Al registrar la salida de un colaborador en RRHH, su usuario debe desactivarse en milisegundos.\n"
            "3. Bitácora inmutable e intocable: Cualquier intento de manipular los archivos de auditoría generará alarma crítica a la Dirección."
        ),
        "integration_table": {
            "widths": [1.4, 1.8, 1.3, 2.0],
            "headers": ["Módulo Origen", "Evento Disparador", "Módulo Destino", "Impacto Operativo y Contable"],
            "data": [
                ["[26] Seguridad", "Autenticación Exitosa", "Cualquier Módulo", "Habilita pantallas y permisos específicos según el rol asignado."],
                ["Cualquier Módulo", "Modificación o Borrado", "[26] Seguridad", "Asienta registro forense inmutable con valores antes y después."],
                ["[13] RRHH", "Baja de Personal", "[26] Seguridad", "Desactiva inmediatamente credenciales y sesiones abiertas del usuario."],
                ["[26] Seguridad", "Parámetros Fiscales", "[12] Contabilidad", "Fija tasas de IVA, retenciones y monedas de curso legal."],
                ["[26] Configuración", "Política 'Permitir Facturar SKUs en Negativo'", "[1] Ventas & [3] Inventario", "Habilita o bloquea globalmente la venta sin existencias previas y sincroniza en tiempo real vía BroadcastChannel con el Monitor de Regularización."]
            ]
        }
    }
]
