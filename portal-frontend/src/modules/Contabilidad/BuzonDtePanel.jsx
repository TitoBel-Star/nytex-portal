import React, { useState, useEffect, useRef } from 'react';
import DteKardexReceptionPanel from '../../components/DteKardexReceptionPanel';

const EMAIL_PROVIDER_PRESETS = {
  gmail: { label: 'Gmail / Google Workspace', host: 'imap.gmail.com', port: 993, secure: true },
  outlook: { label: 'Outlook / Microsoft 365', host: 'outlook.office365.com', port: 993, secure: true },
  yahoo: { label: 'Yahoo Mail', host: 'imap.mail.yahoo.com', port: 993, secure: true },
  custom: { label: 'Correo Propio / cPanel / Zoho', host: 'mail.tuempresa.com', port: 993, secure: true }
};

export default function BuzonDtePanel({
  buzonData,
  entries = [],
  accountCatalog = [],
  onRefresh,
  onSelectEntry,
  onNotify,
  originModule = 'Contabilidad [12]'
}) {
  const broadcastDteSync = () => {
    try {
      window.dispatchEvent(new Event('nytex:data-sync'));
      const ch = new BroadcastChannel('nytex_dte_sync');
      ch.postMessage({ type: 'DTE_UPDATED', originModule, time: Date.now() });
      ch.close();
    } catch (_) {}
  };
  const [subTab, setSubTab] = useState('Bandeja'); // 'Bandeja' | 'BodegaKardex' | 'Reglas' | 'Configuracion'
  const [focusKardexCode, setFocusKardexCode] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const configSectionRef = useRef(null);
  const [statusFilter, setStatusFilter] = useState('Todas'); // 'Todas' | 'Contabilizada' | 'Cuarentena' | 'Duplicada'
  const [busyAction, setBusyAction] = useState(null);
  const [uploadingJson, setUploadingJson] = useState(false);

  // Estado formulario Configuración de Correo Receptor (IMAP)
  const [providerPreset, setProviderPreset] = useState('gmail');
  const [emailAddress, setEmailAddress] = useState('');
  const [imapHost, setImapHost] = useState('imap.gmail.com');
  const [imapPort, setImapPort] = useState(993);
  const [imapSecure, setImapSecure] = useState(true);
  const [imapPass, setImapPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [mailboxFolder, setMailboxFolder] = useState('INBOX');
  const [companyNit, setCompanyNit] = useState('0614-290524-101-8');
  const [pollSeconds, setPollSeconds] = useState(120);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [testResult, setTestResult] = useState(null);
  const [configLoadedFromServer, setConfigLoadedFromServer] = useState(false);

  // Estado formulario nueva regla automática
  const [ruleName, setRuleName] = useState('');
  const [ruleMatchType, setRuleMatchType] = useState('keyword');
  const [rulePattern, setRulePattern] = useState('');
  const [ruleCategory, setRuleCategory] = useState('Gasto Administrativo');
  const [ruleAccountCode, setRuleAccountCode] = useState('6102-01');
  const [ruleAccountName, setRuleAccountName] = useState('Gastos Administrativos / Financieros Generales');
  const [ruleCostCenter, setRuleCostCenter] = useState('CC-100 Administración General');
  const [rulePriority, setRulePriority] = useState(25);

  const invoices = buzonData?.invoices || [];
  const rules = buzonData?.rules || [];
  const metrics = buzonData?.metrics || {
    totalRecibidas: 0,
    contabilizadasCount: 0,
    cuarentenaCount: 0,
    duplicadasCount: 0,
    totalContabilizado: 0,
    totalIvaAcreditable: 0,
    totalConsumidorFinal: 0,
    tasaAutomatizacion: 100
  };
  const cfg = buzonData?.config || {
    configured: false,
    user: '',
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    hasPassword: false,
    mailbox: 'INBOX',
    pollSeconds: 120,
    autoSyncEnabled: true,
    companyNit: '0614-290524-101-8',
    webhookPath: '/api/contabilidad/buzon-dte/webhook'
  };

  useEffect(() => {
    if (buzonData?.config && !configLoadedFromServer) {
      const c = buzonData.config;
      setProviderPreset(c.providerPreset || 'gmail');
      setEmailAddress(c.user || '');
      setImapHost(c.host || 'imap.gmail.com');
      setImapPort(c.port || 993);
      setImapSecure(c.secure !== false);
      setMailboxFolder(c.mailbox || 'INBOX');
      setCompanyNit(c.companyNit || '0614-290524-101-8');
      setPollSeconds(c.pollSeconds || 120);
      setAutoSyncEnabled(c.autoSyncEnabled !== false);
      setConfigLoadedFromServer(true);
    }
  }, [buzonData, configLoadedFromServer]);

  const handleSelectProviderPreset = (presetKey) => {
    setProviderPreset(presetKey);
    const p = EMAIL_PROVIDER_PRESETS[presetKey];
    if (p) {
      setImapHost(p.host);
      setImapPort(p.port);
      setImapSecure(p.secure);
    }
  };

  const handleSaveEmailConfig = async (e) => {
    e.preventDefault();
    setBusyAction('save_config');
    setTestResult(null);
    try {
      const res = await fetch('/api/contabilidad/buzon-dte/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerPreset,
          emailAddress,
          imapHost,
          imapPort,
          imapSecure,
          imapPass,
          mailbox: mailboxFolder,
          companyNit,
          pollSeconds,
          autoSyncEnabled
        })
      });
      const data = await res.json();
      if (res.ok) {
        setImapPass('');
        onNotify?.({ type: 'success', msg: data.message });
        await onRefresh?.();
      } else {
        onNotify?.({ type: 'error', msg: data.error || 'Error guardando configuración de correo.' });
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleTestEmailConnection = async () => {
    setBusyAction('test_connection');
    setTestResult(null);
    try {
      const res = await fetch('/api/contabilidad/buzon-dte/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailAddress,
          imapHost,
          imapPort,
          imapSecure,
          imapPass,
          mailbox: mailboxFolder
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({ ok: true, msg: data.message });
        onNotify?.({ type: 'success', msg: data.message });
        await onRefresh?.();
      } else {
        setTestResult({ ok: false, msg: data.error || 'No se pudo conectar al buzón IMAP.' });
        onNotify?.({ type: 'error', msg: data.error || 'Error de conexión IMAP.' });
      }
    } catch (err) {
      setTestResult({ ok: false, msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    if (statusFilter === 'Todas') return true;
    return inv.status === statusFilter;
  });

  const handleSimulate = async (scenario, label) => {
    setBusyAction(scenario);
    try {
      const res = await fetch('/api/contabilidad/buzon-dte/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, originModule })
      });
      const data = await res.json();
      if (res.ok || res.status === 409) {
        onNotify?.({
          type: data.duplicate ? 'error' : data.quarantined ? 'warning' : 'success',
          msg: data.message || `Correo simulado (${label}) procesado.`
        });
        await onRefresh?.();
        broadcastDteSync();
      } else {
        onNotify?.({ type: 'error', msg: data.error || data.message || 'Error al procesar simulación.' });
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleUploadJsonFile = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingJson(true);
    let okCount = 0;
    let dupCount = 0;
    let qCount = 0;
    let lastMsg = '';
    try {
      for (const file of files) {
        const lowerName = String(file.name || '').toLowerCase();
        let bodyPayload;
        if (lowerName.endsWith('.pdf')) {
          const isCF = /consumidor\s*final|fcf|dte-?01/i.test(file.name);
          bodyPayload = {
            payload: {
              dteType: isCF ? 'DTE-01' : 'DTE-03',
              vendorName: file.name.replace(/\.pdf$/i, '').slice(0, 60),
              vendorNit: 'PENDIENTE-PDF',
              numeroControl: `PDF-${file.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 14).toUpperCase() || Date.now().toString().slice(-6)}`,
              codigoGeneracion: `PDF-FILE-${file.name.toUpperCase()}-${file.size}`,
              selloRecepcion: null,
              subtotal: 0,
              totalAmount: 0,
              concept: `Archivo PDF cargado sin JSON DTE: ${file.name}`
            },
            attachmentName: file.name,
            channel: 'Carga Manual PDF (Sin JSON)',
            originModule,
            emailSubject: `Archivo PDF cargado desde ${originModule}: ${file.name}`
          };
        } else {
          const text = await file.text();
          const jsonObj = JSON.parse(text);
          bodyPayload = {
            payload: jsonObj,
            attachmentName: file.name,
            channel: 'Carga JSON DTE',
            originModule,
            emailSubject: `Archivo DTE cargado desde ${originModule}: ${file.name}`
          };
        }

        const res = await fetch('/api/contabilidad/buzon-dte/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload)
        });
        const data = await res.json();
        if (res.ok || res.status === 409) {
          lastMsg = data.message || `Archivo ${file.name} procesado.`;
          if (data.duplicate) dupCount += 1;
          else if (data.quarantined) qCount += 1;
          else okCount += 1;
        } else {
          lastMsg = data.error || `Archivo ${file.name} inválido.`;
        }
      }

      if (files.length === 1) {
        onNotify?.({
          type: dupCount > 0 ? 'error' : qCount > 0 ? 'warning' : 'success',
          msg: lastMsg
        });
      } else {
        onNotify?.({
          type: dupCount > 0 ? 'warning' : 'success',
          msg: `Lote procesado (${files.length} archivos desde ${originModule}): ${okCount} contabilizados, ${qCount} en cuarentena, ${dupCount} duplicados bloqueados.`
        });
      }
      await onRefresh?.();
      broadcastDteSync();
    } catch (err) {
      onNotify?.({ type: 'error', msg: `Error leyendo archivo DTE: ${err.message}` });
    } finally {
      setUploadingJson(false);
      e.target.value = '';
    }
  };

  const handleSyncImap = async () => {
    setBusyAction('sync_imap');
    try {
      const res = await fetch('/api/contabilidad/buzon-dte/sync-imap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originModule })
      });
      const data = await res.json();
      if (data.success) {
        onNotify?.({ type: 'success', msg: data.message });
        await onRefresh?.();
        broadcastDteSync();
      } else {
        onNotify?.({ type: 'warning', msg: data.error || 'Buzón IMAP no configurado aún en el servidor.' });
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleApproveQuarantine = async (inv) => {
    setBusyAction(`approve_${inv.id}`);
    try {
      const res = await fetch(`/api/contabilidad/buzon-dte/${inv.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountCode: inv.targetAccountCode,
          accountName: inv.targetAccountName,
          costCenter: inv.costCenter,
          originModule
        })
      });
      const data = await res.json();
      if (res.ok || res.status === 409) {
        onNotify?.({
          type: data.duplicate ? 'error' : 'success',
          msg: data.message || data.error
        });
        await onRefresh?.();
        broadcastDteSync();
      } else {
        onNotify?.({ type: 'error', msg: data.error || 'No se pudo aprobar el documento.' });
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRejectQuarantine = async (inv) => {
    setBusyAction(`reject_${inv.id}`);
    try {
      const res = await fetch(`/api/contabilidad/buzon-dte/${inv.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Rechazada por Auditoría Fiscal (documento inválido o sin sello MH).' })
      });
      const data = await res.json();
      if (res.ok) {
        onNotify?.({ type: 'warning', msg: data.message });
        await onRefresh?.();
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    if (!ruleName.trim() || !rulePattern.trim()) return;
    setBusyAction('add_rule');
    try {
      const res = await fetch('/api/contabilidad/buzon-dte/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: ruleName,
          matchType: ruleMatchType,
          matchPattern: rulePattern,
          category: ruleCategory,
          accountCode: ruleAccountCode,
          accountName: ruleAccountName,
          costCenter: ruleCostCenter,
          priority: rulePriority
        })
      });
      const data = await res.json();
      if (res.ok) {
        setRuleName('');
        setRulePattern('');
        onNotify?.({ type: 'success', msg: `Regla automática "${data.rule.name}" creada y activa.` });
        await onRefresh?.();
      } else {
        onNotify?.({ type: 'error', msg: data.error || 'Error creando regla.' });
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      const res = await fetch(`/api/contabilidad/buzon-dte/rules/${ruleId}`, { method: 'DELETE' });
      if (res.ok) {
        onNotify?.({ type: 'success', msg: 'Regla eliminada del motor automático.' });
        await onRefresh?.();
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    }
  };

  const openLinkedEntry = (entryCode) => {
    const found = entries.find(e => e.entryCode === entryCode);
    if (found) {
      onSelectEntry?.(found);
    } else {
      onNotify?.({ type: 'warning', msg: `Refresque el módulo para abrir la póliza ${entryCode}.` });
    }
  };

  const handleOpenOrSendToBodega = async (inv) => {
    if (inv.kardexReceptionCode && (inv.kardexStatus === 'Pendiente Bodega' || inv.kardexStatus === 'Parcial (Con Faltante)')) {
      setFocusKardexCode(inv.kardexReceptionCode);
      setSubTab('BodegaKardex');
      return;
    }
    setBusyAction(`bodega_${inv.id}`);
    try {
      const res = await fetch(`/api/inventario/dte-receptions/from-inbound/${inv.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok && data.reception) {
        onNotify?.({ type: 'success', msg: data.message });
        await onRefresh?.();
        setFocusKardexCode(data.reception.receptionCode);
        setSubTab('BodegaKardex');
        window.dispatchEvent(new Event('nytex:data-sync'));
      } else {
        onNotify?.({ type: 'error', msg: data.error || 'No se pudo enviar a confirmación de bodega.' });
      }
    } catch (err) {
      onNotify?.({ type: 'error', msg: err.message });
    } finally {
      setBusyAction(null);
    }
  };

  const getDteBadge = (dteType) => {
    switch (dteType) {
      case 'DTE-01': return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'DTE-03': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'DTE-04': return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'DTE-05': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'DTE-06': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'DTE-07': return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'DTE-08': return 'bg-violet-100 text-violet-900 border-violet-300';
      case 'DTE-09': return 'bg-cyan-100 text-cyan-900 border-cyan-300';
      case 'DTE-11': return 'bg-teal-100 text-teal-900 border-teal-300';
      case 'DTE-14': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'DTE-15': return 'bg-pink-100 text-pink-900 border-pink-300';
      case 'INVALIDACION': return 'bg-red-100 text-red-900 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDteLabel = (dteType) => {
    switch (dteType) {
      case 'DTE-01': return 'DTE-01 Consumidor Final';
      case 'DTE-03': return 'DTE-03 Crédito Fiscal (CCF)';
      case 'DTE-04': return 'DTE-04 Nota de Remisión';
      case 'DTE-05': return 'DTE-05 Nota de Crédito';
      case 'DTE-06': return 'DTE-06 Nota de Débito';
      case 'DTE-07': return 'DTE-07 Comprobante Retención 1%';
      case 'DTE-08': return 'DTE-08 Comprobante Liquidación';
      case 'DTE-09': return 'DTE-09 Doc. Contable Liquidación';
      case 'DTE-11': return 'DTE-11 Factura Exportación 0%';
      case 'DTE-14': return 'DTE-14 Sujeto Excluido';
      case 'DTE-15': return 'DTE-15 Comprobante Donación';
      case 'INVALIDACION': return '🚫 Evento Invalidación MH';
      default: return dteType;
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'Contabilizada': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cuarentena': return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Duplicada': return 'bg-red-100 text-red-800 border-red-200';
      case 'Anulado (MH)': return 'bg-slate-200 text-slate-800 border-slate-400';
      case 'Rechazada': return 'bg-gray-200 text-gray-700 border-gray-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const webhookFullUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${cfg.webhookPath}`
    : cfg.webhookPath;

  return (
    <div className="p-6 space-y-6">
      {/* Encabezado Ejecutivo y Flujo Zero-Touch */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white rounded-2xl p-6 shadow-md space-y-5">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                ⚡ Contabilidad Autónoma Zero-Touch (Cero Digitación Manual)
              </span>
              <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-sky-500/25 text-sky-200 border border-sky-400/40">
                🔗 Buzón Compartido: Compras [4] ↔ Contabilidad [12] • Anti-Duplicidad Activa
              </span>
              <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-indigo-500/25 text-indigo-200 border border-indigo-400/30">
                🇸🇻 11/11 DTE MH CAT-002 + Invalidación
              </span>
              <button
                type="button"
                onClick={() => setShowConfigModal(true)}
                className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border cursor-pointer transition hover:opacity-90 ${
                  cfg.configured
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                    : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                }`}
              >
                {cfg.configured ? `🟢 Correo Activo: ${cfg.user} (Editar)` : `🟡 Correo Receptor Sin Configurar — Clic aquí para escribir tu correo`}
              </button>
              {buzonData?.dbStatus && (
                <span
                  className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${
                    buzonData.dbStatus.persistent
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30'
                      : 'bg-orange-500/20 text-orange-200 border-orange-400/40'
                  }`}
                  title={
                    buzonData.dbStatus.persistent
                      ? `Base de datos persistente activa (${buzonData.dbStatus.label})`
                      : 'SQLite temporal en contenedor: configure DATABASE_URL (PostgreSQL) en Render para persistencia permanente entre deploys.'
                  }
                >
                  {buzonData.dbStatus.persistent
                    ? `🗄️ ${buzonData.dbStatus.label}`
                    : '⚠️ BD Temporal (Configure DATABASE_URL PostgreSQL)'}
                </span>
              )}
            </div>
            <h3 className="text-xl font-black">
              Buzón Fiscal Automático MH El Salvador — Catálogo Completo CAT-002 (los 11 DTE + Evento de Invalidación)
            </h3>
            <p className="text-xs text-indigo-100 leading-relaxed">
              Soporte integral para todos los esquemas JSON oficiales del Ministerio de Hacienda (<strong>DTE-01, 03, 04, 05, 06, 07, 08, 09, 11, 14, 15 y Eventos de Invalidación</strong>): capturados desde el correo, validados, clasificados entre <strong>Costo Inventariable vs. Gasto Operacional</strong> y convertidos al instante en <strong>Cuenta por Pagar [9] + Partida Contable Cuadrada [12] + Bodega/Kardex + Libros IVA / F-07 / F-14</strong> sin ingresar datos a mano.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowConfigModal(true)}
              className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-lg shadow transition flex items-center gap-1.5"
            >
              <span>✉️</span>
              <span>Configurar Correo Receptor</span>
            </button>
            <label className="cursor-pointer px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5">
              <span>📎</span>
              <span>{uploadingJson ? 'Procesando DTE...' : 'Subir JSON / PDF DTE'}</span>
              <input
                type="file"
                accept=".json,.pdf,application/json,application/pdf"
                multiple
                onChange={handleUploadJsonFile}
                className="hidden"
                disabled={uploadingJson}
              />
            </label>
            <button
              type="button"
              onClick={handleSyncImap}
              disabled={busyAction === 'sync_imap'}
              className="px-3.5 py-2 bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold rounded-lg transition flex items-center gap-1.5"
            >
              <span>🔄</span>
              <span>{busyAction === 'sync_imap' ? 'Sincronizando...' : 'Sincronizar Correo IMAP'}</span>
            </button>
          </div>
        </div>

        {/* Diagrama de 5 Etapas del Ciclo Completo */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-white/10 text-[11px]">
          {[
            { step: '1. Correo Proveedor', desc: 'Clic aquí para escribir el correo donde llegan los DTE/PDF', clickable: true },
            { step: '2. Validación Fiscal', desc: 'Anti-duplicidad UUID, Sello MH y cuadre aritmético' },
            { step: '3. Motor Reglas IA', desc: 'Separa Inventario vs. Gasto + Centro de Costos' },
            { step: '4. Partida & CxP', desc: 'DTE-03 acredita 13% IVA; DTE-01 sin crédito fiscal' },
            { step: '5. Bodega & Cierre', desc: 'Homologación SKU → Kardex (CPP) + F-07, F-14 y Balanza' }
          ].map((s, idx) => (
            <div
              key={idx}
              onClick={s.clickable ? () => setShowConfigModal(true) : undefined}
              className={`bg-white/10 rounded-xl p-2.5 border ${
                s.clickable
                  ? 'border-amber-400/60 hover:bg-amber-400/20 cursor-pointer transition'
                  : 'border-white/10'
              }`}
            >
              <div className="font-bold text-amber-300 flex items-center justify-between">
                <span>{s.step}</span>
                {s.clickable && <span className="text-[10px] underline">Configurar ➔</span>}
              </div>
              <div className="text-indigo-100/90 mt-0.5 leading-snug">{s.desc}</div>
            </div>
          ))}
        </div>

        {/* KPIs en Vivo */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-2">
          <div className="bg-slate-900/60 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-300">Contabilizadas Auto</div>
            <div className="text-xl font-black font-mono text-emerald-300">{metrics.contabilizadasCount}</div>
            <div className="text-[10px] text-indigo-200">{metrics.tasaAutomatizacion}% Zero-Touch</div>
          </div>
          <div className="bg-slate-900/60 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-300">Monto Contabilizado</div>
            <div className="text-xl font-black font-mono text-white">
              ${(metrics.totalContabilizado || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-indigo-200">Sin captura manual</div>
          </div>
          <div className="bg-slate-900/60 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-300">Crédito Fiscal (DTE-03)</div>
            <div className="text-xl font-black font-mono text-cyan-300">
              ${(metrics.totalIvaAcreditable || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-indigo-200">Directo al F-07</div>
          </div>
          <div className="bg-slate-900/60 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-300">Consumidor Final (DTE-01)</div>
            <div className="text-xl font-black font-mono text-amber-300">
              ${(metrics.totalConsumidorFinal || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[10px] text-indigo-200">100% Gasto (Sin IVA F-07)</div>
          </div>
          <div className="bg-slate-900/60 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-300">Cuarentena / Bloq. / Anul.</div>
            <div className="text-xl font-black font-mono text-rose-300">
              {metrics.cuarentenaCount}{' '}
              <span className="text-xs text-gray-400">
                / {metrics.duplicadasCount} dup{(metrics.anuladasCount || 0) > 0 ? ` / ${metrics.anuladasCount} anul` : ''}
              </span>
            </div>
            <div className="text-[10px] text-indigo-200">Errores y anulaciones MH</div>
          </div>
        </div>
      </div>

      {/* Sub-pestañas del Buzón Fiscal */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'Bandeja', label: `📬 Bandeja de Correos & Pólizas (${invoices.length})` },
            {
              id: 'BodegaKardex',
              label: `📦 Bodega & Kardex${
                (metrics.kardexPendingCount || 0) + (metrics.kardexShortageCount || 0) > 0
                  ? ` (${metrics.kardexPendingCount || 0} pend.${(metrics.kardexShortageCount || 0) > 0 ? ` / ${metrics.kardexShortageCount} falt.` : ''})`
                  : ''
              }`,
              highlight: (metrics.kardexPendingCount || 0) + (metrics.kardexShortageCount || 0) > 0
            },
            { id: 'Reglas', label: `🧠 Motor de Reglas Costo vs. Gasto (${rules.length})` },
            { id: 'Configuracion', label: '⚙️ Conexión Correo IMAP, Webhook & Ciclo Completo' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition ${
                subTab === t.id
                  ? 'bg-indigo-700 text-white shadow-sm'
                  : t.highlight
                    ? 'bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 animate-pulse'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'Bandeja' && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-gray-500 font-bold">Estado:</span>
            {['Todas', 'Contabilizada', 'Cuarentena', 'Anulado (MH)', 'Duplicada'].map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded font-semibold ${
                  statusFilter === st ? 'bg-indigo-100 text-indigo-900 font-bold' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================================================================ */}
      {/* SUB-VISTA 1: BANDEJA DE CORREOS Y CONTABILIZACIÓN AUTOMÁTICA     */}
      {/* ================================================================ */}
      {subTab === 'Bandeja' && (
        <div className="space-y-5">
          {/* Panel de Pruebas en Vivo (Simulador de los 11 DTE CAT-002 + Evento de Invalidación MH) */}
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wide">
                  ⚡ Simulador en Vivo: Catálogo Completo MH El Salvador (11 DTE CAT-002 + Evento Invalidación)
                </h4>
                <p className="text-[11px] text-indigo-800">
                  Pruebe cualquier tipo de JSON oficial de Hacienda y verifique su contabilización automática (CxP, Partida Doble cuadrada, Bodega/Kardex, F-07, Libros IVA o Reversión por Anulación).
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleSimulate('dte03_materia_prima', 'DTE-03 Materia Prima')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte03_materia_prima' ? '⏳ Procesando...' : '📦 DTE-03 (CCF Materia Prima + Ret. 1%)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte03_mercaderia_empaque', 'DTE-03 Mercadería F-4 MERCOSAL')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte03_mercaderia_empaque' ? '⏳ Procesando...' : '🧴 DTE-03 Mercadería F-4 (Factor ×4 + Perc. 1%)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte01_consumidor_final', 'DTE-01 Consumidor Final')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte01_consumidor_final' ? '⏳ Procesando...' : '🧾 DTE-01 (Consumidor Final)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte03_servicios_gasto', 'DTE-03 Energía / Gasto')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte03_servicios_gasto' ? '⏳ Procesando...' : '💡 DTE-03 (Energía / Gasto Admin)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte14_sujeto_excluido', 'DTE-14 Sujeto Excluido')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte14_sujeto_excluido' ? '⏳ Procesando...' : '🧑‍🔧 DTE-14 (Sujeto Excluido 10%)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte05_nota_credito', 'DTE-05 Nota de Crédito')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte05_nota_credito' ? '⏳ Procesando...' : '↩️ DTE-05 (Nota de Crédito)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte06_nota_debito', 'DTE-06 Nota de Débito')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte06_nota_debito' ? '⏳ Procesando...' : '📈 DTE-06 (Nota de Débito)'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1 border-t border-indigo-200/70">
                <button
                  onClick={() => handleSimulate('dte04_nota_remision', 'DTE-04 Nota de Remisión')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte04_nota_remision' ? '⏳ Procesando...' : '🚚 DTE-04 (Nota Remisión → Bodega)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte07_retencion_iva', 'DTE-07 Comprobante Retención 1%')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte07_retencion_iva' ? '⏳ Procesando...' : '🏦 DTE-07 (Retención 1% IVA a Favor)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte08_liquidacion', 'DTE-08 Comprobante Liquidación')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte08_liquidacion' ? '⏳ Procesando...' : '📑 DTE-08 (Comprobante Liquidación)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte09_dcl_pos', 'DTE-09 Doc. Contable Liquidación POS')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte09_dcl_pos' ? '⏳ Procesando...' : '💳 DTE-09 (DCL Liquidación POS/Banco)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte11_exportacion', 'DTE-11 Factura Exportación')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte11_exportacion' ? '⏳ Procesando...' : '🌎 DTE-11 (Exportación Tasa 0%)'}
                </button>
                <button
                  onClick={() => handleSimulate('dte15_donacion', 'DTE-15 Comprobante Donación')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'dte15_donacion' ? '⏳ Procesando...' : '🤝 DTE-15 (Comprobante Donación)'}
                </button>
                <button
                  onClick={() => handleSimulate('evento_invalidacion', 'Evento Invalidación MH')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'evento_invalidacion' ? '⏳ Procesando...' : '🚫 Simular Evento Invalidación MH'}
                </button>
                <button
                  onClick={() => handleSimulate('cuarentena_sin_sello', 'Error Sin Sello MH')}
                  disabled={Boolean(busyAction)}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  {busyAction === 'cuarentena_sin_sello' ? '⏳ Procesando...' : '🛡️ Cuarentena (Sin Sello MH)'}
                </button>
              </div>
            </div>
          </div>

          {/* Tabla de Facturas Procesadas desde Correo */}
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100 text-gray-600 uppercase font-bold border-b">
                <tr>
                  <th className="p-3">Tipo DTE & Folio</th>
                  <th className="p-3">Proveedor & Correo Origen</th>
                  <th className="p-3">Clasificación Automática</th>
                  <th className="p-3 text-right">Subtotal / IVA / Total</th>
                  <th className="p-3 text-center">Crédito IVA</th>
                  <th className="p-3">CxP & Partida Contable</th>
                  <th className="p-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-10 text-center text-gray-400">
                      Aún no hay facturas en esta vista. Use los botones del simulador arriba o cargue un archivo <strong>.JSON DTE</strong> real para ver la contabilización instantánea sin digitación manual.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-indigo-50/20 align-top">
                      <td className="p-3 space-y-1">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getDteBadge(inv.dteType)}`}>
                          {getDteLabel(inv.dteType)}
                        </span>
                        <div className="font-mono font-bold text-gray-900">{inv.numeroControl}</div>
                        <div className="text-[10px] font-mono text-gray-400">UUID: {String(inv.codigoGeneracion || '').slice(0, 18)}...</div>
                        <div className="text-[10px] text-gray-500">Fecha: {inv.issueDate} • {inv.conditionOperacion}</div>
                      </td>

                      <td className="p-3 space-y-0.5">
                        <div className="font-bold text-gray-900">{inv.vendorName}</div>
                        <div className="font-mono text-[11px] text-gray-500">NIT: {inv.vendorNit}</div>
                        <div className="text-[11px] text-indigo-700">✉️ {inv.senderEmail}</div>
                        <div className="text-[10px] text-gray-400 truncate max-w-[220px]" title={inv.emailSubject}>
                          📎 {inv.attachmentName} ({inv.channel})
                        </div>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {inv.originModule && (
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                              inv.originModule.includes('Compras')
                                ? 'bg-amber-50 text-amber-900 border-amber-200'
                                : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            }`}>
                              📍 {inv.originModule}
                            </span>
                          )}
                          {inv.linkedPoCode && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              🛒 {inv.linkedPoCode}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3 space-y-1">
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">
                          {inv.classificationCategory}
                        </span>
                        <div className="font-mono font-bold text-indigo-800">
                          {inv.targetAccountCode}
                        </div>
                        <div className="text-[11px] text-gray-700 leading-tight">{inv.targetAccountName}</div>
                        <div className="text-[10px] text-gray-500">Centro Costo: {inv.costCenter}</div>
                      </td>

                      <td className="p-3 text-right font-mono space-y-0.5">
                        <div className="text-gray-600">Sub: ${(inv.subtotal || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                        {inv.grantsIvaCredit ? (
                          <div className="text-emerald-700 font-bold">IVA 13%: ${(inv.ivaAmount || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                        ) : (
                          <div className="text-amber-700 text-[10px]">Sin Crédito IVA</div>
                        )}
                        {inv.perceptionIva > 0 && (
                          <div className="text-cyan-700 text-[10px] font-bold">IVA Perc. 1% (Art. 163): +${Number(inv.perceptionIva).toFixed(2)}</div>
                        )}
                        {inv.otherTaxes > 0 && (
                          <div className="text-indigo-700 text-[10px] font-bold">Otros Trib. DTE: +${Number(inv.otherTaxes).toFixed(2)}</div>
                        )}
                        {inv.retentionIva > 0 && (
                          <div className="text-rose-700 text-[10px]">Ret. IVA 1%: -${inv.retentionIva.toFixed(2)}</div>
                        )}
                        {inv.retentionRenta > 0 && (
                          <div className="text-purple-700 text-[10px] font-bold">Ret. Renta 10%: -${inv.retentionRenta.toFixed(2)}</div>
                        )}
                        <div className="font-black text-gray-900 text-sm border-t border-gray-200 pt-0.5">
                          ${(inv.totalAmount || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </div>
                      </td>

                      <td className="p-3 text-center">
                        {inv.dteType === 'INVALIDACION' ? (
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-900 font-bold text-[10px]">
                            🚫 Reversión MH
                          </span>
                        ) : inv.dteType === 'DTE-07' ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                            ✓ Ret. 1% a Favor F-07
                          </span>
                        ) : inv.dteType === 'DTE-04' ? (
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 font-bold text-[10px]">
                            🚚 Solo Logística
                          </span>
                        ) : inv.dteType === 'DTE-11' ? (
                          <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 font-bold text-[10px]">
                            🌎 Tasa 0% Export.
                          </span>
                        ) : inv.dteType === 'DTE-15' ? (
                          <span className="px-2 py-0.5 rounded-full bg-pink-100 text-pink-900 font-bold text-[10px]">
                            🤝 Deducible ISR
                          </span>
                        ) : inv.grantsIvaCredit ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            ✓ Acredita F-07
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                            ✗ No Acredita
                          </span>
                        )}
                      </td>

                      <td className="p-3 space-y-1.5">
                        {inv.billCode ? (
                          <div className="font-mono text-[11px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded font-bold inline-block">
                            CxP: {inv.billCode}
                          </div>
                        ) : inv.status === 'Contabilizada' && inv.dteType !== 'INVALIDACION' ? (
                          <div className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded inline-block">
                            Sin CxP ({inv.dteType === 'DTE-04' ? 'Solo Bodega' : 'Asiento Directo'})
                          </div>
                        ) : null}
                        {inv.journalEntryCode && (
                          <div>
                            <button
                              onClick={() => openLinkedEntry(inv.journalEntryCode)}
                              className="font-mono text-[11px] bg-purple-100 hover:bg-purple-200 text-purple-900 px-2 py-1 rounded font-bold transition"
                            >
                              📑 Ver {inv.journalEntryCode}
                            </button>
                          </div>
                        )}
                        {inv.quarantineReason && (
                          <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 p-2 rounded max-w-[220px]">
                            ⚠️ {inv.quarantineReason}
                          </div>
                        )}
                      </td>

                      <td className="p-3 text-center space-y-2">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(inv.status)}`}>
                          {inv.status === 'Contabilizada' ? '✓ Contabilizada' : inv.status === 'Anulado (MH)' ? '🚫 Anulado (MH)' : inv.status}
                        </span>
                        {inv.status === 'Cuarentena' && (
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => handleApproveQuarantine(inv)}
                              disabled={busyAction === `approve_${inv.id}`}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded shadow-sm"
                            >
                              ✅ Aprobar y Contabilizar
                            </button>
                            <button
                              onClick={() => handleRejectQuarantine(inv)}
                              disabled={busyAction === `reject_${inv.id}`}
                              className="px-2 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800 text-[10px] font-bold rounded"
                            >
                              ✕ Rechazar
                            </button>
                          </div>
                        )}
                        {inv.autoReplySent && inv.status === 'Contabilizada' && (
                          <div className="text-[10px] text-emerald-600 font-semibold">✉️ Acuse enviado</div>
                        )}
                        {inv.status === 'Contabilizada' && !['DTE-07', 'DTE-09', 'DTE-11', 'DTE-15', 'INVALIDACION'].includes(inv.dteType) && (
                          <div className="pt-1 border-t border-gray-100">
                            {inv.kardexStatus === 'Pendiente Bodega' ? (
                              <button
                                type="button"
                                onClick={() => handleOpenOrSendToBodega(inv)}
                                className="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-[10px] font-black rounded shadow-xs transition"
                              >
                                📦 Confirmar Bodega
                              </button>
                            ) : inv.kardexStatus === 'Parcial (Con Faltante)' ? (
                              <button
                                type="button"
                                onClick={() => handleOpenOrSendToBodega(inv)}
                                className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 text-[10px] font-black rounded shadow-xs transition animate-pulse"
                                title="Recepción parcial con faltante físico en cuenta 1104-09. Clic para recibir faltante o cerrar con Nota de Crédito DTE-05."
                              >
                                ⚠️ Faltante Bodega
                              </button>
                            ) : inv.kardexStatus === 'Aplicado a Kardex' ? (
                              <span className="inline-block px-2 py-0.5 bg-teal-50 text-teal-800 border border-teal-200 rounded text-[10px] font-bold">
                                ✓ En Kardex
                              </span>
                            ) : inv.kardexStatus === 'Omitido' ? (
                              <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px]">
                                Omitido Kardex
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={busyAction === `bodega_${inv.id}`}
                                onClick={() => handleOpenOrSendToBodega(inv)}
                                className="px-2 py-0.5 bg-slate-100 hover:bg-teal-100 text-slate-700 hover:text-teal-900 text-[10px] font-bold rounded transition"
                                title="Enviar los artículos de este DTE a Confirmación de Bodega para ingresarlos al Kardex"
                              >
                                + Enviar a Kardex
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-VISTA 1.B: RECEPCIÓN DE BODEGA, HOMOLOGACIÓN SKU & KARDEX    */}
      {/* ================================================================ */}
      {subTab === 'BodegaKardex' && (
        <DteKardexReceptionPanel
          focusReceptionCode={focusKardexCode}
          onClearFocus={() => setFocusKardexCode(null)}
          onConfirmed={() => onRefresh?.()}
          onNotify={onNotify}
        />
      )}

      {/* ================================================================ */}
      {/* SUB-VISTA 2: MOTOR DE REGLAS CONTABLES (COSTO VS. GASTO)         */}
      {/* ================================================================ */}
      {subTab === 'Reglas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-xs text-purple-900">
              <strong>Regla de Oro Costo vs. Gasto:</strong> El motor analiza automáticamente el NIT del proveedor y las descripciones de los ítems del JSON/PDF recibido por correo. Las compras de mercadería/materias primas entran a <strong>Activo Inventario (1106-01)</strong>, mientras que los servicios, alquileres, fletes de entrega y papelería (incluidos Consumidor Final DTE-01) se cargan directo a su <strong>Cuenta de Gasto (Clase 6) + Centro de Costos</strong>.
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-100 text-gray-600 uppercase font-bold border-b">
                  <tr>
                    <th className="p-3">Prioridad</th>
                    <th className="p-3">Regla & Patrón de Detección</th>
                    <th className="p-3">Categoría</th>
                    <th className="p-3">Cuenta Destino & Centro Costos</th>
                    <th className="p-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rules.map(r => (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono font-bold text-purple-800">#{r.priority}</td>
                      <td className="p-3 space-y-0.5">
                        <div className="font-bold text-gray-900">{r.name}</div>
                        <div className="text-[10px] font-mono text-gray-500">
                          [{r.matchType}] {r.matchPattern}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-800 rounded font-semibold text-[11px]">
                          {r.category}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-mono font-bold text-emerald-800">{r.accountCode}</div>
                        <div className="text-[11px] text-gray-700">{r.accountName}</div>
                        <div className="text-[10px] text-gray-500">{r.costCenter}</div>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteRule(r.id)}
                          className="text-rose-600 hover:underline font-bold text-[11px]"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Formulario para agregar nueva regla */}
          <form onSubmit={handleAddRule} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3 h-fit">
            <h4 className="font-bold text-sm text-gray-900 border-b pb-2">+ Nueva Regla de Auto-Contabilización</h4>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Nombre de la Regla</label>
              <input
                type="text"
                required
                value={ruleName}
                onChange={e => setRuleName(e.target.value)}
                placeholder="Ej. Combustible Flota Logística"
                className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Tipo de Coincidencia</label>
                <select
                  value={ruleMatchType}
                  onChange={e => setRuleMatchType(e.target.value)}
                  className="w-full px-2 py-2 text-xs border border-gray-300 rounded-lg"
                >
                  <option value="keyword">Palabras Clave (|)</option>
                  <option value="vendor_nit">NIT Exacto Proveedor</option>
                  <option value="dte_type">Tipo de DTE</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Prioridad (menor = antes)</label>
                <input
                  type="number"
                  value={rulePriority}
                  onChange={e => setRulePriority(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Patrón (palabras separadas por | o NIT)</label>
              <input
                type="text"
                required
                value={rulePattern}
                onChange={e => setRulePattern(e.target.value)}
                placeholder="ej. diesel|gasolina|puma|uno|texaco"
                className="w-full px-3 py-2 text-xs font-mono border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Categoría Financiera</label>
              <select
                value={ruleCategory}
                onChange={e => setRuleCategory(e.target.value)}
                className="w-full px-2 py-2 text-xs border border-gray-300 rounded-lg"
              >
                <option value="Inventario / Costo Mercadería">Inventario / Costo Mercadería (Activo)</option>
                <option value="Gasto Administrativo">Gasto Administrativo</option>
                <option value="Gasto de Ventas / Distribución">Gasto de Ventas / Distribución</option>
                <option value="Servicios Básicos / Alquiler">Servicios Básicos / Alquiler</option>
                <option value="Servicios Profesionales">Servicios Profesionales</option>
                <option value="Activo Fijo (Capitalizable)">Activo Fijo (Capitalizable)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Cuenta Contable Destino</label>
              <select
                value={ruleAccountCode}
                onChange={e => {
                  const code = e.target.value;
                  setRuleAccountCode(code);
                  const found = accountCatalog.find(a => a.code === code);
                  if (found) setRuleAccountName(found.name);
                }}
                className="w-full px-2 py-2 text-xs font-mono border border-gray-300 rounded-lg"
              >
                {accountCatalog.filter(a => a.level !== 'Mayor').map(acc => (
                  <option key={acc.code} value={acc.code}>
                    {acc.code} — {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">Centro de Costos</label>
              <select
                value={ruleCostCenter}
                onChange={e => setRuleCostCenter(e.target.value)}
                className="w-full px-2 py-2 text-xs border border-gray-300 rounded-lg"
              >
                <option value="CC-100 Administración General">CC-100 Administración General</option>
                <option value="CC-200 Ventas y Mercadeo">CC-200 Ventas y Mercadeo</option>
                <option value="CC-300 Finanzas y Tesorería">CC-300 Finanzas y Tesorería</option>
                <option value="CC-400 Producción y Almacén">CC-400 Producción y Almacén</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={busyAction === 'add_rule'}
              className="w-full py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold rounded-lg shadow transition"
            >
              💾 Guardar Regla Automática
            </button>
          </form>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-VISTA 3: CONFIGURACIÓN DE CORREO RECEPTOR (IMAP) & WEBHOOK   */}
      {/* ================================================================ */}
      {subTab === 'Configuracion' && (
        <div ref={configSectionRef} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* FORMULARIO DIRECTO PARA ESCRIBIR EL CORREO RECEPTOR */}
          <form onSubmit={handleSaveEmailConfig} className="bg-white border-2 border-indigo-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-2 border-b pb-3">
              <div>
                <h4 className="font-black text-sm text-indigo-950">
                  ✉️ Configurar Correo Electrónico donde Llegan las Facturas
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Escriba aquí la cuenta de correo de su empresa donde los proveedores envían los DTE / Consumidor Final. Contabilidad leerá este buzón automáticamente.
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                cfg.configured ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {cfg.configured ? '● Conectado' : '○ Pendiente'}
              </span>
            </div>

            {/* Selector rápido de proveedor */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                1. Seleccione su proveedor de correo:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(EMAIL_PROVIDER_PRESETS).map(([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectProviderPreset(key)}
                    className={`px-3 py-2 rounded-lg border text-left font-bold transition ${
                      providerPreset === key
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Correo Electrónico */}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                2. Correo Electrónico Receptor de Facturas <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={emailAddress}
                onChange={e => setEmailAddress(e.target.value)}
                placeholder="ejemplo: facturas@tuempresa.com"
                className="w-full px-3 py-2.5 text-sm font-semibold border-2 border-indigo-200 focus:border-indigo-500 rounded-lg outline-none"
              />
            </div>

            {/* Contraseña / Contraseña de Aplicación */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-gray-700">
                  3. Contraseña de Aplicación (App Password / IMAP) {!cfg.hasPassword && <span className="text-red-500">*</span>}
                </label>
                {cfg.hasPassword && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    ✓ Contraseña guardada (deje vacío para conservarla)
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type={showPass ? 'text' : 'password'}
                  required={!cfg.hasPassword}
                  value={imapPass}
                  onChange={e => setImapPass(e.target.value)}
                  placeholder={cfg.hasPassword ? '•••••••••••••••• (guardada y cifrada)' : 'Ej. abcd efgh ijkl mnop (16 caracteres en Gmail)'}
                  className="flex-1 px-3 py-2 text-xs font-mono border border-gray-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-bold"
                >
                  {showPass ? '🙈 Ocultar' : '👁️ Ver'}
                </button>
              </div>
            </div>

            {/* Servidor IMAP + Puerto + Carpeta */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-1">
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Servidor IMAP</label>
                <input
                  type="text"
                  required
                  value={imapHost}
                  onChange={e => setImapHost(e.target.value)}
                  className="w-full px-2.5 py-2 font-mono text-xs border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Puerto SSL</label>
                <input
                  type="number"
                  value={imapPort}
                  onChange={e => setImapPort(e.target.value)}
                  className="w-full px-2.5 py-2 font-mono text-xs border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Carpeta a Leer</label>
                <input
                  type="text"
                  value={mailboxFolder}
                  onChange={e => setMailboxFolder(e.target.value)}
                  placeholder="INBOX"
                  className="w-full px-2.5 py-2 font-mono text-xs border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            {/* NIT de la Empresa + Frecuencia */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">NIT de su Empresa (Receptor DTE)</label>
                <input
                  type="text"
                  value={companyNit}
                  onChange={e => setCompanyNit(e.target.value)}
                  placeholder="0614-290524-101-8"
                  className="w-full px-3 py-2 font-mono text-xs border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Revisar Correos Cada:</label>
                <select
                  value={pollSeconds}
                  onChange={e => setPollSeconds(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg"
                >
                  <option value={60}>Cada 1 minuto (Tiempo Real)</option>
                  <option value={120}>Cada 2 minutos (Recomendado)</option>
                  <option value={300}>Cada 5 minutos</option>
                  <option value={600}>Cada 10 minutos</option>
                </select>
              </div>
            </div>

            {/* Toggle Auto-Sync */}
            <label className="flex items-center gap-2.5 p-3 bg-emerald-50 border border-emerald-200 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={autoSyncEnabled}
                onChange={e => setAutoSyncEnabled(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
              <div>
                <div className="font-bold text-emerald-950">Activar Lectura y Contabilización Automática en Segundo Plano</div>
                <div className="text-[11px] text-emerald-800">
                  Sube las facturas DTE/Consumidor Final y crea CxP + Partida Contable automáticamente sin abrir el sistema.
                </div>
              </div>
            </label>

            {/* Resultado de Prueba de Conexión */}
            {(testResult || cfg.lastTestMessage) && (
              <div className={`p-3 rounded-xl border text-[11px] font-semibold ${
                (testResult ? testResult.ok : cfg.lastTestStatus === 'OK')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                {testResult ? testResult.msg : cfg.lastTestMessage}
              </div>
            )}

            {/* Botones de Acción */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleTestEmailConnection}
                disabled={Boolean(busyAction)}
                className="flex-1 py-2.5 px-4 bg-white hover:bg-gray-50 text-indigo-800 border-2 border-indigo-300 font-bold rounded-xl transition"
              >
                {busyAction === 'test_connection' ? '⏳ Probando...' : '🔌 Probar Conexión IMAP'}
              </button>
              <button
                type="submit"
                disabled={Boolean(busyAction)}
                className="flex-1 py-2.5 px-4 bg-indigo-700 hover:bg-indigo-800 text-white font-black rounded-xl shadow transition"
              >
                {busyAction === 'save_config' ? '⏳ Guardando...' : '💾 Guardar y Activar Buzón'}
              </button>
            </div>
          </form>

          {/* GUÍA RÁPIDA + WEBHOOK ALTERNATIVO */}
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-2.5">
              <h4 className="font-black text-sm text-amber-950">
                🔑 ¿Cómo obtener la Contraseña de Aplicación en Gmail o Microsoft 365?
              </h4>
              <ol className="list-decimal pl-5 space-y-1.5 text-amber-900 leading-relaxed">
                <li><strong>En Gmail / Google Workspace:</strong> Entre a <em>Cuenta de Google ➔ Seguridad ➔ Verificación en 2 pasos (activarla) ➔ Contraseñas de aplicaciones</em>. Cree una llamada <strong>"NyTEX Contabilidad"</strong> y copie los 16 caracteres en el campo 3.</li>
                <li><strong>En Outlook / Microsoft 365:</strong> Active IMAP en su buzón y genere una <em>Contraseña de aplicación</em> desde Seguridad de su cuenta Microsoft.</li>
                <li><strong>En Correo Propio (cPanel / Hostinger / GoDaddy):</strong> Use directamente el servidor <code className="bg-white px-1 rounded">mail.sudominio.com</code>, puerto <code className="bg-white px-1 rounded">993</code> y la contraseña normal del correo.</li>
                <li>Una vez guardado, haga clic en <strong>🔌 Probar Conexión IMAP</strong> y luego en <strong>🔄 Sincronizar Correo IMAP</strong> para importar las facturas de los últimos 14 días al instante.</li>
              </ol>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
              <h4 className="font-bold text-sm text-gray-900 border-b pb-2">
                🌐 Opción Alternativa (Webhook sin Contraseña IMAP)
              </h4>
              <p className="text-gray-600 leading-relaxed">
                Si prefiere reenviar correos automáticamente desde SendGrid, Mailgun, Microsoft Power Automate, Make o n8n sin ingresar contraseña IMAP, apunte su webhook a:
              </p>
              <div className="p-3 bg-gray-100 border border-gray-300 rounded-lg font-mono text-[11px] break-all font-bold text-indigo-900">
                POST {webhookFullUrl}
              </div>
              <div className="space-y-1 text-gray-700 pt-1">
                <div className="font-bold text-gray-900">Cierre Contable Automático Garantizado:</div>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>DTE-03 (CCF):</strong> Inventario/Gasto + <strong>13% IVA Crédito Fiscal (1108-01)</strong> ➔ Libro de Compras + <strong>F-07</strong>.</li>
                  <li><strong>DTE-01 (Consumidor Final):</strong> 100% Gasto (<strong>sin Crédito Fiscal IVA</strong>, no contamina F-07).</li>
                  <li><strong>DTE-14 (Sujeto Excluido):</strong> Retiene <strong>10% ISR (2106-08)</strong> ➔ <strong>F-14</strong> + <strong>F-910</strong>.</li>
                  <li><strong>PDF sin JSON:</strong> Si un proveedor envía solo PDF, entra a <strong>Cuarentena</strong> para no perder ningún documento.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODAL INSTANTÁNEO DE CONFIGURACIÓN DEL CORREO RECEPTOR           */}
      {/* ================================================================ */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border-2 border-indigo-200 overflow-hidden my-6 text-xs">
            <div className="bg-gradient-to-r from-indigo-900 to-purple-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black">✉️ Configurar Correo Electrónico donde Llegan las Facturas</h3>
                <p className="text-[11px] text-indigo-200">
                  Escriba el correo corporativo receptor; Contabilidad leerá los DTE y Consumidor Final automáticamente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                await handleSaveEmailConfig(e);
              }}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              {/* 1. Proveedor */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                  1. Elige tu proveedor de correo (autocompleta servidor IMAP):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(EMAIL_PROVIDER_PRESETS).map(([key, info]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectProviderPreset(key)}
                      className={`px-3 py-2 rounded-lg border text-left font-bold transition ${
                        providerPreset === key
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {info.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Correo Electrónico */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  2. Escribe aquí el Correo Electrónico Receptor de Facturas <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  autoFocus
                  value={emailAddress}
                  onChange={e => setEmailAddress(e.target.value)}
                  placeholder="ejemplo: facturas@tuempresa.com"
                  className="w-full px-3.5 py-2.5 text-sm font-semibold border-2 border-indigo-300 focus:border-indigo-600 rounded-lg outline-none bg-white text-gray-900"
                />
              </div>

              {/* 3. Contraseña */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-[11px] font-bold text-gray-700">
                    3. Contraseña de Aplicación (App Password / IMAP) {!cfg.hasPassword && <span className="text-red-500">*</span>}
                  </label>
                  {cfg.hasPassword && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      ✓ Contraseña guardada
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required={!cfg.hasPassword}
                    value={imapPass}
                    onChange={e => setImapPass(e.target.value)}
                    placeholder={cfg.hasPassword ? '•••••••••••••••• (guardada y cifrada)' : 'Ej. abcd efgh ijkl mnop (16 caracteres en Gmail)'}
                    className="flex-1 px-3 py-2 text-xs font-mono border border-gray-300 rounded-lg text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-bold"
                  >
                    {showPass ? '🙈 Ocultar' : '👁️ Ver'}
                  </button>
                </div>
              </div>

              {/* 4. Servidor IMAP + Puerto + Carpeta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Servidor IMAP</label>
                  <input
                    type="text"
                    required
                    value={imapHost}
                    onChange={e => setImapHost(e.target.value)}
                    className="w-full px-2.5 py-2 font-mono text-xs border border-gray-300 rounded-lg text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Puerto SSL</label>
                  <input
                    type="number"
                    value={imapPort}
                    onChange={e => setImapPort(e.target.value)}
                    className="w-full px-2.5 py-2 font-mono text-xs border border-gray-300 rounded-lg text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Carpeta</label>
                  <input
                    type="text"
                    value={mailboxFolder}
                    onChange={e => setMailboxFolder(e.target.value)}
                    className="w-full px-2.5 py-2 font-mono text-xs border border-gray-300 rounded-lg text-gray-900"
                  />
                </div>
              </div>

              {/* 5. NIT + Frecuencia */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">NIT de tu Empresa (Receptor DTE)</label>
                  <input
                    type="text"
                    value={companyNit}
                    onChange={e => setCompanyNit(e.target.value)}
                    className="w-full px-3 py-2 font-mono text-xs border border-gray-300 rounded-lg text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Revisar Correos Cada:</label>
                  <select
                    value={pollSeconds}
                    onChange={e => setPollSeconds(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg text-gray-900"
                  >
                    <option value={60}>Cada 1 minuto (Tiempo Real)</option>
                    <option value={120}>Cada 2 minutos (Recomendado)</option>
                    <option value={300}>Cada 5 minutos</option>
                    <option value={600}>Cada 10 minutos</option>
                  </select>
                </div>
              </div>

              {/* Resultado Prueba */}
              {(testResult || cfg.lastTestMessage) && (
                <div className={`p-3 rounded-xl border text-[11px] font-semibold ${
                  (testResult ? testResult.ok : cfg.lastTestStatus === 'OK')
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}>
                  {testResult ? testResult.msg : cfg.lastTestMessage}
                </div>
              )}

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900">
                <strong>Tip Gmail / Microsoft 365:</strong> Genera una <em>Contraseña de Aplicación</em> de 16 caracteres desde Seguridad de tu cuenta. En correo propio cPanel usa <code className="bg-white px-1 rounded">mail.tudominio.com</code> y tu contraseña normal.
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={handleTestEmailConnection}
                  disabled={Boolean(busyAction)}
                  className="flex-1 py-2.5 px-4 bg-white hover:bg-gray-50 text-indigo-800 border-2 border-indigo-300 font-bold rounded-xl transition"
                >
                  {busyAction === 'test_connection' ? '⏳ Probando...' : '🔌 Probar Conexión IMAP'}
                </button>
                <button
                  type="submit"
                  disabled={Boolean(busyAction)}
                  className="flex-1 py-2.5 px-4 bg-indigo-700 hover:bg-indigo-800 text-white font-black rounded-xl shadow transition"
                >
                  {busyAction === 'save_config' ? '⏳ Guardando...' : '💾 Guardar y Activar Buzón'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
                >
                  Cerrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
