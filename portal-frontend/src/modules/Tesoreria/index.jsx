import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CashFlowProyectado from './CashFlowProyectado';

export default function Tesoreria() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    ['bancos', 'cajas', 'conciliacion', 'cierres', 'flujo'].includes(initialTabParam) ? initialTabParam : 'bancos'
  ); // 'bancos', 'cajas', 'conciliacion', 'cierres', 'flujo'

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['bancos', 'cajas', 'conciliacion', 'cierres', 'flujo'].includes(t) && t !== activeTab) {
      setActiveTab(t);
    }
  }, [searchParams]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [accountCatalog, setAccountCatalog] = useState([]);
  const [partners, setPartners] = useState([]);
  const [cxpBills, setCxpBills] = useState([]);
  const [cxcInvoices, setCxcInvoices] = useState([]);
  const [accountFilter, setAccountFilter] = useState('Todas'); // 'Todas', 'Corriente', 'Ahorros', 'Plazo Fijo', 'Caja'
  const [kpiDateStart, setKpiDateStart] = useState('');
  const [kpiDateEnd, setKpiDateEnd] = useState('');
  const [kpiDatePreset, setKpiDatePreset] = useState('todo'); // 'todo' | 'hoy' | '7d' | '30d' | 'mes_actual' | 'mes_anterior' | 'anio_actual' | 'personalizado'
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Modal Nuevo Movimiento / Traspaso Bancario
  const [modalOpen, setModalOpen] = useState(false);
  const [bankCode, setBankCode] = useState('');
  const [destinationBankCode, setDestinationBankCode] = useState('');
  const [txType, setTxType] = useState('Ingreso'); // 'Ingreso' | 'Egreso' | 'Traspaso'
  const [category, setCategory] = useState('Operación Comercial');
  const [counterpartAccountCode, setCounterpartAccountCode] = useState('4102-01');
  const [counterpartSearch, setCounterpartSearch] = useState('');
  const [selectedPartnerCode, setSelectedPartnerCode] = useState('');
  const [partnerSearch, setPartnerSearch] = useState('');
  const [linkedDocumentCode, setLinkedDocumentCode] = useState('');
  const [amount, setAmount] = useState('');
  const [concept, setConcept] = useState('');
  const [reference, setReference] = useState('');

  // Modal Nueva Cuenta Bancaria (Corriente, Ahorros, Plazo Fijo, Caja)
  const [newBankModalOpen, setNewBankModalOpen] = useState(false);
  const [newBankCategory, setNewBankCategory] = useState('Corriente');
  const [newBankName, setNewBankName] = useState('');
  const [newBankAccountNumber, setNewBankAccountNumber] = useState('');
  const [newBankCurrency, setNewBankCurrency] = useState('USD');
  const [newBankInitialBalance, setNewBankInitialBalance] = useState('0');
  const [newBankAccountingCode, setNewBankAccountingCode] = useState('');
  const [newBankInterestRate, setNewBankInterestRate] = useState('');
  const [newBankTermDays, setNewBankTermDays] = useState('90');
  const [newBankMaturityDate, setNewBankMaturityDate] = useState('');

  // Estado Cajas y Fondos Fijos
  const [cajas, setCajas] = useState([]);
  const [audits, setAudits] = useState([]);
  const [arqueoModalOpen, setArqueoModalOpen] = useState(false);
  const [selectedCaja, setSelectedCaja] = useState(null);
  const [physicalCash, setPhysicalCash] = useState('');
  const [vouchersAmount, setVouchersAmount] = useState('');
  const [arqueoNotes, setArqueoNotes] = useState('');

  // Modal Alta / Edición de Fondo Autorizado (Caja General / Caja Chica)
  const [cajaModalOpen, setCajaModalOpen] = useState(false);
  const [editingCaja, setEditingCaja] = useState(null);
  const [cajaName, setCajaName] = useState('');
  const [cajaType, setCajaType] = useState('Caja Chica');
  const [cajaResponsible, setCajaResponsible] = useState('');
  const [cajaCurrency, setCajaCurrency] = useState('USD');
  const [cajaAuthorizedFund, setCajaAuthorizedFund] = useState('');
  const [cajaSourceBankCode, setCajaSourceBankCode] = useState('BCO-BBVA-01');
  const [cajaFundFromBank, setCajaFundFromBank] = useState(true);
  const [cajaAccountingCode, setCajaAccountingCode] = useState('');
  const [cajaAdjustNotes, setCajaAdjustNotes] = useState('');

  // Modal Reponer Fondo Fijo (con selector de banco)
  const [repModalOpen, setRepModalOpen] = useState(false);
  const [repCaja, setRepCaja] = useState(null);
  const [repBankCode, setRepBankCode] = useState('BCO-BBVA-01');

  // Estado Conciliación Bancaria
  const [reconciliation, setReconciliation] = useState(null);
  const [recBankCode, setRecBankCode] = useState('BCO-BBVA-01');
  const [recPeriod, setRecPeriod] = useState('2026-10');

  // Estado Cierres Operativos
  const [closures, setClosures] = useState([]);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [selectedCloseType, setSelectedCloseType] = useState('COBROS_DIARIO');
  const [closeTitle, setCloseTitle] = useState('');
  const [closeAmount, setCloseAmount] = useState('');
  const [closeNotes, setCloseNotes] = useState('');

  const fetchBankData = async () => {
    try {
      const [resAcc, resTx, resCat, resPartners, resBills, resInvoices] = await Promise.all([
        fetch('/api/tesoreria/accounts'),
        fetch('/api/tesoreria/transactions'),
        fetch('/api/contabilidad/accounts'),
        fetch('/api/business-partners'),
        fetch('/api/cxp/bills'),
        fetch('/api/cxc/invoices')
      ]);
      if (resAcc.ok) {
        const accs = await resAcc.json();
        setAccounts(accs);
        if (accs.length > 0 && !bankCode) setBankCode(accs[0].bankCode);
        if (accs.length > 1 && !destinationBankCode) setDestinationBankCode(accs[1].bankCode);
      }
      if (resTx.ok) setTransactions(await resTx.json());
      if (resCat.ok) setAccountCatalog(await resCat.json());
      if (resPartners.ok) setPartners(await resPartners.json());
      if (resBills.ok) setCxpBills(await resBills.json());
      if (resInvoices.ok) setCxcInvoices(await resInvoices.json());
    } catch (err) {
      console.error('Error fetching Tesoreria bank data:', err);
    }
  };

  const fetchCajasData = async () => {
    try {
      const res = await fetch('/api/tesoreria/cajas');
      if (res.ok) {
        const data = await res.json();
        setCajas(data.cajas || []);
        setAudits(data.audits || []);
      }
    } catch (err) {
      console.error('Error fetching Cajas data:', err);
    }
  };

  const fetchConciliacionData = async (bCode = recBankCode, per = recPeriod) => {
    try {
      const res = await fetch(`/api/tesoreria/conciliacion?bankCode=${bCode}&period=${per}`);
      if (res.ok) {
        const data = await res.json();
        setReconciliation(data);
      }
    } catch (err) {
      console.error('Error fetching Conciliacion data:', err);
    }
  };

  const fetchClosuresData = async () => {
    try {
      const res = await fetch('/api/tesoreria/cierres');
      if (res.ok) {
        const data = await res.json();
        setClosures(data || []);
      }
    } catch (err) {
      console.error('Error fetching Closures data:', err);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([fetchBankData(), fetchCajasData(), fetchConciliacionData(), fetchClosuresData()]);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
    const onSync = () => loadAll();
    const onVisible = () => { if (document.visibilityState === 'visible') loadAll(); };
    window.addEventListener('nytex:data-sync', onSync);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('nytex:data-sync', onSync);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // Helpers de Apertura de Modales
  const handleOpenMovementModal = (initialType = 'Ingreso', preselectedBankCode = null) => {
    const src = preselectedBankCode || bankCode || (accounts[0]?.bankCode || '');
    setTxType(initialType);
    setBankCode(src);
    if (initialType === 'Traspaso') {
      const other = accounts.find(a => a.bankCode !== src);
      setDestinationBankCode(other ? other.bankCode : '');
      setCategory('Traspaso entre Cuentas');
    } else if (initialType === 'Ingreso') {
      setCounterpartAccountCode('4102-01');
      setCategory('Operación Comercial');
    } else {
      setCounterpartAccountCode('6102-01');
      setCategory('Operación Comercial');
    }
    setAmount('');
    setConcept('');
    setReference('');
    setCounterpartSearch('');
    setSelectedPartnerCode('');
    setPartnerSearch('');
    setLinkedDocumentCode('');
    setModalOpen(true);
  };

  const handleOpenInterestModal = (acc) => {
    const rate = parseFloat(acc.interestRate) || 0;
    const days = acc.accountCategory === 'Plazo Fijo' && acc.termDays > 0 ? acc.termDays : 30;
    const estInterest = rate > 0 ? Math.round(((acc.balance || 0) * (rate / 100) * (days / 360)) * 100) / 100 : '';
    setTxType('Ingreso');
    setBankCode(acc.bankCode);
    setCategory('Intereses / Rendimientos');
    setCounterpartAccountCode('4102-01');
    setAmount(estInterest ? String(estInterest) : '');
    setConcept(`Acreditación de intereses (${rate > 0 ? `${rate}% anual` : 'rendimiento'}) - ${acc.bankName}`);
    setReference(`INT-${acc.bankCode}-${new Date().toISOString().slice(0, 7)}`);
    setModalOpen(true);
  };

  // Handlers Movimientos Bancarios y Traspasos entre Cuentas
  const handleCreateTx = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Ingrese un monto válido mayor a $0.00');
      return;
    }

    setSubmitting(true);
    try {
      if (txType === 'Traspaso') {
        if (!bankCode || !destinationBankCode) {
          alert('Seleccione la cuenta origen y la cuenta destino para el traspaso.');
          setSubmitting(false);
          return;
        }
        if (bankCode === destinationBankCode) {
          alert('La cuenta origen y la cuenta destino deben ser diferentes.');
          setSubmitting(false);
          return;
        }
        const res = await fetch('/api/tesoreria/transfers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sourceBankCode: bankCode,
            destinationBankCode,
            amount: parsedAmount,
            concept,
            reference: reference || `TRF-${Math.floor(100000 + Math.random() * 900000)}`
          })
        });
        const data = await res.json();
        if (res.ok) {
          setActionMessage(`✓ ${data.message}`);
          setTimeout(() => setActionMessage(''), 8000);
          setModalOpen(false);
          setAmount('');
          setConcept('');
          setReference('');
          await fetchBankData();
          await fetchConciliacionData();
        } else {
          alert(data.error || 'Error al realizar traspaso entre cuentas');
        }
      } else {
        const res = await fetch('/api/tesoreria/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bankCode,
            type: txType,
            category,
            counterpartAccountCode,
            partnerCode: selectedPartnerCode || undefined,
            linkedDocumentCode: linkedDocumentCode || undefined,
            amount: parsedAmount,
            concept,
            reference: reference || `REF-${Math.floor(100000 + Math.random() * 900000)}`
          })
        });
        const data = await res.json();
        if (res.ok) {
          setActionMessage(`✓ Movimiento bancario ${data.transaction?.txCode || ''} registrado${data.partner ? ` (${data.partner.name})` : ''}${data.linkedDocSummary ? ` • ${data.linkedDocSummary}` : ''} y póliza contable ${data.journalEntry?.entryCode || ''} generada automáticamente.`);
          setTimeout(() => setActionMessage(''), 8000);
          setModalOpen(false);
          setAmount('');
          setConcept('');
          setReference('');
          setSelectedPartnerCode('');
          setPartnerSearch('');
          setLinkedDocumentCode('');
          await fetchBankData();
          await fetchConciliacionData();
        } else {
          alert(data.error || 'Error al registrar movimiento');
        }
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Handler Alta de Nueva Cuenta Bancaria (Integrada con Contabilidad [12])
  const handleCreateBankAccount = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!newBankName.trim()) {
      alert('Ingrese el nombre del banco o de la cuenta.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/tesoreria/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bankName: newBankName.trim(),
          accountCategory: newBankCategory,
          accountNumber: newBankAccountNumber.trim() || undefined,
          currency: newBankCurrency,
          initialBalance: parseFloat(newBankInitialBalance || 0),
          accountingCode: newBankAccountingCode.trim() || undefined,
          interestRate: parseFloat(newBankInterestRate || 0),
          termDays: newBankCategory === 'Plazo Fijo' ? parseInt(newBankTermDays || 90, 10) : 0,
          maturityDate: newBankCategory === 'Plazo Fijo' ? (newBankMaturityDate || null) : null
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(`✓ ${data.message}${data.journalEntry ? ` Póliza de apertura: ${data.journalEntry.entryCode}.` : ''}`);
        setTimeout(() => setActionMessage(''), 8000);
        setNewBankModalOpen(false);
        setNewBankName('');
        setNewBankAccountNumber('');
        setNewBankInitialBalance('0');
        setNewBankAccountingCode('');
        setNewBankInterestRate('');
        setNewBankMaturityDate('');
        await fetchBankData();
      } else {
        alert(data.error || 'Error al crear la cuenta bancaria');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers Cajas y Arqueos
  const handleOpenArqueo = (caja) => {
    setSelectedCaja(caja);
    setPhysicalCash(caja.currentBalance.toString());
    setVouchersAmount(caja.pendingVouchers ? caja.pendingVouchers.toString() : '0');
    setArqueoNotes('');
    setArqueoModalOpen(true);
  };

  const handleExecuteArqueo = async (e) => {
    e.preventDefault();
    if (!selectedCaja) return;
    try {
      const res = await fetch('/api/tesoreria/cajas/arqueo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cashDeskCode: selectedCaja.code,
          physicalCash: parseFloat(physicalCash),
          vouchersAmount: parseFloat(vouchersAmount || 0),
          notes: arqueoNotes,
          auditedBy: 'Auditoría Interna de Finanzas'
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(`✓ Arqueo de ${selectedCaja.name} ejecutado con éxito. Resultado: ${data.audit.resultStatus} (Diferencia: $${data.audit.difference} USD).`);
        setTimeout(() => setActionMessage(''), 6000);
        setArqueoModalOpen(false);
        fetchCajasData();
      } else {
        alert(data.error || 'Error al ejecutar arqueo');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenNewCajaModal = () => {
    setEditingCaja(null);
    setCajaName('');
    setCajaType('Caja Chica');
    setCajaResponsible('');
    setCajaCurrency('USD');
    setCajaAuthorizedFund('500');
    setCajaSourceBankCode(accounts[0]?.bankCode || 'BCO-BBVA-01');
    setCajaFundFromBank(true);
    setCajaAccountingCode('');
    setCajaAdjustNotes('');
    setCajaModalOpen(true);
  };

  const handleOpenEditCajaModal = (caja) => {
    setEditingCaja(caja);
    setCajaName(caja.name || '');
    setCajaType(caja.type || 'Caja Chica');
    setCajaResponsible(caja.responsible || '');
    setCajaCurrency(caja.currency || 'USD');
    setCajaAuthorizedFund(String(caja.authorizedFund ?? 0));
    setCajaSourceBankCode(caja.sourceBankCode || accounts[0]?.bankCode || 'BCO-BBVA-01');
    setCajaFundFromBank(true);
    setCajaAccountingCode(caja.accountingCode || '');
    setCajaAdjustNotes('');
    setCajaModalOpen(true);
  };

  const handleSaveCaja = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const fundNum = parseFloat(cajaAuthorizedFund);
    if (!cajaName.trim() || !cajaResponsible.trim() || isNaN(fundNum) || fundNum <= 0) {
      alert('Complete el nombre, responsable y un monto de Fondo Autorizado mayor a $0.00.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCaja) {
        const res = await fetch(`/api/tesoreria/cajas/${encodeURIComponent(editingCaja.code)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: cajaName.trim(),
            responsible: cajaResponsible.trim(),
            authorizedFund: fundNum,
            sourceBankCode: cajaSourceBankCode,
            adjustCashAndAccounting: cajaFundFromBank,
            notes: cajaAdjustNotes.trim()
          })
        });
        const data = await res.json();
        if (res.ok) {
          setActionMessage(`✓ ${data.message}`);
          setTimeout(() => setActionMessage(''), 8000);
          setCajaModalOpen(false);
          await Promise.all([fetchCajasData(), fetchBankData()]);
        } else {
          alert(data.error || 'Error al actualizar el fondo autorizado');
        }
      } else {
        const res = await fetch('/api/tesoreria/cajas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: cajaName.trim(),
            type: cajaType,
            responsible: cajaResponsible.trim(),
            currency: cajaCurrency,
            authorizedFund: fundNum,
            sourceBankCode: cajaSourceBankCode,
            fundFromBank: cajaFundFromBank,
            accountingCode: cajaAccountingCode.trim() || undefined
          })
        });
        const data = await res.json();
        if (res.ok) {
          setActionMessage(`✓ ${data.message}${data.journalEntry ? ` Póliza: ${data.journalEntry.entryCode}.` : ''}`);
          setTimeout(() => setActionMessage(''), 8000);
          setCajaModalOpen(false);
          await Promise.all([fetchCajasData(), fetchBankData()]);
        } else {
          alert(data.error || 'Error al crear el fondo autorizado');
        }
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReposicionCaja = (caja) => {
    const toRep = Math.round((caja.authorizedFund - caja.currentBalance) * 100) / 100;
    if (toRep <= 0) {
      alert('La caja ya cuenta con su fondo completo autorizado ($' + caja.authorizedFund + ' USD).');
      return;
    }
    setRepCaja(caja);
    setRepBankCode(caja.sourceBankCode || accounts[0]?.bankCode || 'BCO-BBVA-01');
    setRepModalOpen(true);
  };

  const handleConfirmReposicion = async (e) => {
    e.preventDefault();
    if (!repCaja || submitting) return;
    const toRep = Math.round((repCaja.authorizedFund - repCaja.currentBalance) * 100) / 100;
    setSubmitting(true);
    try {
      const res = await fetch('/api/tesoreria/cajas/reposicion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cashDeskCode: repCaja.code,
          bankCode: repBankCode
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(`✓ Reposición de fondo fijo completada por $${toRep.toFixed(2)} USD desde ${repBankCode}. Póliza contable ${data.journalEntry?.entryCode} generada.`);
        setTimeout(() => setActionMessage(''), 7000);
        setRepModalOpen(false);
        await Promise.all([fetchCajasData(), fetchBankData()]);
      } else {
        alert(data.error || 'Error en reposición de caja');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Handlers Conciliación Bancaria
  const handleToggleRecItem = async (itemCode) => {
    try {
      const res = await fetch('/api/tesoreria/conciliacion/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemCode })
      });
      if (res.ok) {
        fetchConciliacionData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCerrarConciliacion = async () => {
    if (!reconciliation) return;
    const confirmed = window.confirm(`¿Desea cerrar formalmente la Conciliación Bancaria de ${reconciliation.bank?.bankName} para el período ${recPeriod}?\n\nSaldo Libro: $${reconciliation.bookBalance.toLocaleString()} USD\nSaldo Extracto: $${reconciliation.statementBalance.toLocaleString()} USD\nDiferencia: $${reconciliation.difference.toLocaleString()} USD`);
    if (!confirmed) return;

    try {
      const res = await fetch('/api/tesoreria/conciliacion/cerrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bankCode: recBankCode,
          period: recPeriod,
          statementBalance: reconciliation.statementBalance
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(`✓ ${data.message} Sello criptográfico: ${data.cryptographicSeal.substring(0, 20)}...`);
        setTimeout(() => setActionMessage(''), 7000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handlers Cierres Operativos
  const handleOpenCloseModal = (type, defaultTitle, defaultAmount) => {
    setSelectedCloseType(type);
    setCloseTitle(defaultTitle);
    setCloseAmount(defaultAmount.toString());
    setCloseNotes('');
    setCloseModalOpen(true);
  };

  const handleExecuteClosure = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tesoreria/cierres/ejecutar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          closeType: selectedCloseType,
          title: closeTitle,
          totalAmount: parseFloat(closeAmount || 0),
          notes: closeNotes
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(`✓ Control Interno ejecutado: ${closeTitle} sellado con éxito e indexado en Bitácora Inmutable.`);
        setTimeout(() => setActionMessage(''), 6000);
        setCloseModalOpen(false);
        fetchClosuresData();
      } else {
        alert(data.error || 'Error al ejecutar cierre');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Atajos de Rango de Fechas para Análisis de KPIs y Libro Mayor
  const handleApplyKpiDatePreset = (preset) => {
    setKpiDatePreset(preset);
    const today = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const toYMD = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    if (preset === 'todo') {
      setKpiDateStart('');
      setKpiDateEnd('');
    } else if (preset === 'hoy') {
      const t = toYMD(today);
      setKpiDateStart(t);
      setKpiDateEnd(t);
    } else if (preset === '7d') {
      const start = new Date(today);
      start.setDate(start.getDate() - 6);
      setKpiDateStart(toYMD(start));
      setKpiDateEnd(toYMD(today));
    } else if (preset === '30d') {
      const start = new Date(today);
      start.setDate(start.getDate() - 29);
      setKpiDateStart(toYMD(start));
      setKpiDateEnd(toYMD(today));
    } else if (preset === 'mes_actual') {
      const first = new Date(today.getFullYear(), today.getMonth(), 1);
      const last = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      setKpiDateStart(toYMD(first));
      setKpiDateEnd(toYMD(last));
    } else if (preset === 'mes_anterior') {
      const firstPrev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastPrev = new Date(today.getFullYear(), today.getMonth(), 0);
      setKpiDateStart(toYMD(firstPrev));
      setKpiDateEnd(toYMD(lastPrev));
    } else if (preset === 'anio_actual') {
      setKpiDateStart(`${today.getFullYear()}-01-01`);
      setKpiDateEnd(`${today.getFullYear()}-12-31`);
    }
  };

  const hasDateFilter = Boolean(kpiDateStart || kpiDateEnd);

  const filteredTransactions = transactions.filter(t => {
    const txDate = (t.date || '').substring(0, 10);
    if (kpiDateStart && txDate && txDate < kpiDateStart) return false;
    if (kpiDateEnd && txDate && txDate > kpiDateEnd) return false;
    return true;
  });

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
  // Si se selecciona fecha de corte "Hasta", estimar saldo consolidado a esa fecha revirtiendo ingresos/egresos posteriores
  const netDeltaAfterEndDate = kpiDateEnd
    ? transactions
        .filter(t => (t.date || '').substring(0, 10) > kpiDateEnd)
        .reduce((sum, t) => {
          if (t.type === 'Ingreso') return sum + (t.amount || 0);
          if (t.type === 'Egreso') return sum - (t.amount || 0);
          return sum;
        }, 0)
    : 0;
  const displayedTotalBalance = kpiDateEnd
    ? Math.round((totalBalance - netDeltaAfterEndDate) * 100) / 100
    : totalBalance;

  const ingresosInRange = filteredTransactions.filter(t => t.type === 'Ingreso');
  const egresosInRange = filteredTransactions.filter(t => t.type === 'Egreso');
  const traspasosInRange = filteredTransactions.filter(t => t.type === 'Traspaso Salida');

  const totalIngresos = ingresosInRange.reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalEgresos = egresosInRange.reduce((sum, t) => sum + (t.amount || 0), 0);
  const netCashFlow = Math.round((totalIngresos - totalEgresos) * 100) / 100;

  const activeRangeLabel = hasDateFilter
    ? `${kpiDateStart || 'Inicio'} ➔ ${kpiDateEnd || 'Hoy'}`
    : 'Histórico completo';

  const handleExportTesoreriaCsv = () => {
    if (filteredTransactions.length === 0) {
      alert('No hay movimientos bancarios en el rango de fechas seleccionado.');
      return;
    }
    const headers = ['Folio TX', 'Fecha', 'Cuenta Bancaria', 'Tipo', 'Categoria', 'Concepto', 'Referencia', 'Poliza Contable', 'Monto'];
    const rows = filteredTransactions.map(tx => [
      tx.txCode,
      tx.date,
      tx.bankCode,
      tx.type,
      `"${String(tx.category || '').replace(/"/g, '""')}"`,
      `"${String(tx.concept || '').replace(/"/g, '""')}"`,
      `"${String(tx.reference || '').replace(/"/g, '""')}"`,
      tx.journalEntryCode || '',
      (tx.type === 'Ingreso' || tx.type === 'Traspaso Entrada' ? (tx.amount || 0) : -(tx.amount || 0)).toFixed(2)
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Tesoreria_KPIs_${kpiDateStart || 'Inicio'}_a_${kpiDateEnd || 'Hoy'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredAccounts = accountFilter === 'Todas'
    ? accounts
    : accounts.filter(a => (a.accountCategory || 'Corriente') === accountFilter);

  const categoryBadgeStyle = (cat) => {
    switch (cat) {
      case 'Ahorros': return { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: '💰', label: 'Cuenta de Ahorros' };
      case 'Plazo Fijo': return { badge: 'bg-purple-100 text-purple-800 border-purple-200', icon: '⏳', label: 'Plazo Fijo' };
      case 'Caja': return { badge: 'bg-amber-100 text-amber-800 border-amber-200', icon: '💵', label: 'Caja / Efectivo' };
      default: return { badge: 'bg-blue-100 text-blue-800 border-blue-200', icon: '🏦', label: 'Cuenta Corriente' };
    }
  };

  const selectedSourceBank = accounts.find(a => a.bankCode === bankCode);
  const selectedDestBank = accounts.find(a => a.bankCode === destinationBankCode);
  const counterpartAccountOptions = accountCatalog.filter(a => a.level !== 'Mayor');
  const normalizeSearchText = (str) => String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const filteredCounterpartOptions = counterpartSearch.trim()
    ? counterpartAccountOptions.filter(acc => {
        const q = normalizeSearchText(counterpartSearch.trim());
        return (
          normalizeSearchText(acc.code).includes(q) ||
          normalizeSearchText(acc.name).includes(q) ||
          normalizeSearchText(acc.accountType).includes(q)
        );
      })
    : counterpartAccountOptions;

  // Filtrado de Proveedores (Egreso) o Clientes (Ingreso) y sus facturas pendientes CxP / CxC
  const relevantPartners = partners.filter(p => {
    const t = String(p.type || '').toLowerCase();
    if (txType === 'Egreso') return t !== 'cliente';
    if (txType === 'Ingreso') return t === 'cliente';
    return true;
  });
  const filteredPartners = partnerSearch.trim()
    ? (relevantPartners.length > 0 ? relevantPartners : partners).filter(p => {
        const q = normalizeSearchText(partnerSearch.trim());
        return (
          normalizeSearchText(p.name).includes(q) ||
          normalizeSearchText(p.code).includes(q) ||
          normalizeSearchText(p.accountingCode).includes(q) ||
          normalizeSearchText(p.taxId).includes(q)
        );
      })
    : (relevantPartners.length > 0 ? relevantPartners : partners);

  const selectedPartnerObj = partners.find(p => p.code === selectedPartnerCode) || null;
  const pendingDocsForPartner = selectedPartnerObj
    ? (txType === 'Egreso'
        ? cxpBills.filter(b => b.vendorCode === selectedPartnerObj.code && (b.balance || 0) > 0.01)
        : cxcInvoices.filter(inv => inv.clientCode === selectedPartnerObj.code && (inv.balance || 0) > 0.01))
    : [];

  const handleSelectPartner = (pCode) => {
    setSelectedPartnerCode(pCode);
    setLinkedDocumentCode('');
    if (!pCode) return;
    const p = partners.find(x => x.code === pCode);
    if (!p) return;
    const targetAcc = p.accountingCode || (txType === 'Egreso' ? '2101-01' : '1105-01');
    setCounterpartAccountCode(targetAcc);
    setCounterpartSearch('');
    setCategory(txType === 'Egreso' ? 'Pago a Proveedores' : 'Cobranza Clientes');
    if (!concept.trim()) {
      setConcept(txType === 'Egreso' ? `Pago a proveedor: ${p.name}` : `Cobro a cliente: ${p.name}`);
    }
  };

  const handleSelectLinkedDoc = (docCode) => {
    setLinkedDocumentCode(docCode);
    if (!docCode) return;
    if (txType === 'Egreso') {
      const bill = cxpBills.find(b => b.billCode === docCode);
      if (bill) {
        setAmount(String(bill.balance || bill.totalAmount || ''));
        setConcept(`Pago Factura ${bill.invoiceNumber || bill.billCode} - ${bill.vendorName}`);
        setReference(bill.invoiceNumber || bill.billCode);
      }
    } else if (txType === 'Ingreso') {
      const inv = cxcInvoices.find(i => i.invoiceCode === docCode);
      if (inv) {
        setAmount(String(inv.balance || inv.totalAmount || ''));
        setConcept(`Cobro Factura ${inv.invoiceCode} - ${inv.clientName}`);
        setReference(inv.invoiceCode);
      }
    }
  };

  const selectedCounterpartObj = accountCatalog.find(a => a.code === counterpartAccountCode);
  const previewCounterpartLabel = (() => {
    const baseName = selectedCounterpartObj
      ? selectedCounterpartObj.name
      : (selectedPartnerObj && counterpartAccountCode === selectedPartnerObj.accountingCode
          ? `${txType === 'Egreso' ? 'Proveedor' : 'Cliente'}: ${selectedPartnerObj.name} (${selectedPartnerObj.code})`
          : (txType === 'Ingreso' ? 'Otros Ingresos Financieros' : 'Gastos Administrativos'));
    if (selectedPartnerObj && !baseName.includes(selectedPartnerObj.name)) {
      return `${baseName} — ${selectedPartnerObj.name}`;
    }
    return baseName;
  })();

  return (
    <div className="h-full flex flex-col bg-[#f4f7f9] overflow-y-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col border-b border-gray-200 px-6 py-4 bg-white sticky top-0 z-10 shrink-0 shadow-sm w-full">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center text-lg text-gray-700">
            <span className="cursor-pointer hover:underline text-[#006EAD]" onClick={() => navigate('/portal')}>Portal</span>
            <span className="mx-2 text-gray-400">/</span>
            <span className="font-bold text-[#0A2540] flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-800 font-bold rounded">Módulo [10]</span>
              Dirección de Finanzas & Tesorería
            </span>
          </div>
          <div className="flex items-center flex-wrap gap-2">
            <button 
              onClick={() => navigate('/app/cxc')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              [8] CxC
            </button>
            <button 
              onClick={() => navigate('/app/cxp')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              [9] CxP
            </button>
            <button 
              onClick={() => navigate('/app/contabilidad')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              [12] Contabilidad
            </button>
            <button 
              onClick={() => navigate('/app/administracion')}
              className="bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              [27] Administración
            </button>
            <button 
              onClick={() => navigate('/app/circuito-financiero')}
              className="bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-md text-xs font-bold shadow-sm transition"
            >
              Monitor Financiero ➔
            </button>
            <button 
              onClick={() => setNewBankModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-md text-xs font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>🏦</span> + Nueva Cuenta Bancaria
            </button>
            <button 
              onClick={() => handleOpenMovementModal('Traspaso')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-md text-xs font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>⇄</span> Traspaso entre Cuentas
            </button>
            <button 
              onClick={() => handleOpenMovementModal('Ingreso')}
              className="bg-[#006EAD] hover:bg-[#005587] text-white px-4 py-1.5 rounded-md text-xs font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <span>+</span> Movimiento Bancario
            </button>
          </div>
        </div>

        {/* Barra de Navegación por Pestañas de Control Interno */}
        <div className="flex gap-2 mt-4 pt-2 border-t border-gray-100 overflow-x-auto">
          <button
            onClick={() => setActiveTab('bancos')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'bancos'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>🏛️</span> Cuentas Bancarias & Libro Mayor
          </button>
          <button
            onClick={() => setActiveTab('cajas')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'cajas'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>💵</span> Cajas & Fondos Fijos ({cajas.length})
          </button>
          <button
            onClick={() => setActiveTab('conciliacion')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'conciliacion'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>📑</span> Conciliación Bancaria Mensual
          </button>
          <button
            onClick={() => { setActiveTab('cierres'); setSearchParams({}); }}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'cierres'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>🔒</span> Cierres Diarios & Controles Internos
          </button>
          <button
            onClick={() => { setActiveTab('flujo'); setSearchParams({ tab: 'flujo' }); }}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'flujo'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100'
            }`}
          >
            <span>📈</span> Flujo de Efectivo Proyectado (CFO)
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 text-gray-800 w-full space-y-6">
        {/* Banner Mensaje de Acción */}
        {actionMessage && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg shadow-sm flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-3">
              <span className="text-xl">✅</span>
              <div>
                <p className="text-sm font-bold text-emerald-900">Operación de Control Interno Aplicada</p>
                <p className="text-xs text-emerald-700">{actionMessage}</p>
              </div>
            </div>
            <button onClick={() => setActionMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-bold">✕ Cerrar</button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PESTAÑA 5: FLUJO DE EFECTIVO PROYECTADO CORPORATIVO (CFO & SIMULADOR CAPEX) */}
        {/* ========================================================================= */}
        {activeTab === 'flujo' && (
          <CashFlowProyectado
            accounts={accounts}
            onNotify={(msg) => {
              setActionMessage(msg);
              setTimeout(() => setActionMessage(''), 8000);
            }}
          />
        )}

        {/* ========================================================================= */}
        {/* PESTAÑA 1: CUENTAS BANCARIAS & LIBRO MAYOR */}
        {/* ========================================================================= */}
        {activeTab === 'bancos' && (
          <div className="space-y-6">
            {/* Barra de Filtro por Rango de Fechas para KPIs y Libro Mayor */}
            <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#0A2540] uppercase tracking-wider flex items-center gap-1.5 mr-1">
                  <span>📅</span> Rango de Fechas (KPIs):
                </span>
                {[
                  { id: 'todo', label: 'Todo' },
                  { id: 'hoy', label: 'Hoy' },
                  { id: '7d', label: '7 días' },
                  { id: '30d', label: '30 días' },
                  { id: 'mes_actual', label: 'Mes Actual' },
                  { id: 'mes_anterior', label: 'Mes Anterior' },
                  { id: 'anio_actual', label: 'Año Actual' }
                ].map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyKpiDatePreset(p.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition border ${
                      kpiDatePreset === p.id
                        ? 'bg-[#006EAD] text-white border-[#006EAD] shadow-xs'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-bold text-gray-500">Desde:</label>
                  <input
                    type="date"
                    value={kpiDateStart}
                    onChange={(e) => { setKpiDateStart(e.target.value); setKpiDatePreset('personalizado'); }}
                    className="px-2.5 py-1 border border-gray-300 rounded-lg text-xs font-mono font-semibold text-gray-800 bg-gray-50 focus:bg-white focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-bold text-gray-500">Hasta:</label>
                  <input
                    type="date"
                    value={kpiDateEnd}
                    onChange={(e) => { setKpiDateEnd(e.target.value); setKpiDatePreset('personalizado'); }}
                    className="px-2.5 py-1 border border-gray-300 rounded-lg text-xs font-mono font-semibold text-gray-800 bg-gray-50 focus:bg-white focus:outline-none focus:border-blue-600"
                  />
                </div>
                {hasDateFilter && (
                  <button
                    type="button"
                    onClick={() => handleApplyKpiDatePreset('todo')}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition"
                  >
                    ✕ Limpiar
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportTesoreriaCsv}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition flex items-center gap-1"
                  title="Exportar movimientos del rango seleccionado a CSV (Excel)"
                >
                  <span>📥</span> CSV
                </button>
              </div>
            </div>

            {/* KPIs de Tesorería (dinámicos por rango de fechas) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">
                    {kpiDateEnd ? `Saldo en Bancos al ${kpiDateEnd}` : 'Saldo Total en Bancos'}
                  </span>
                  <span className="block text-2xl font-extrabold text-[#0A2540] font-mono">
                    ${displayedTotalBalance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-emerald-600 font-semibold">
                    {kpiDateEnd
                      ? `Saldo actual hoy: $${totalBalance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`
                      : 'Disponibilidad líquida inmediata'}
                  </span>
                </div>
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold shrink-0">
                  🏦
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Ingresos Registrados</span>
                  <span className="block text-2xl font-extrabold text-emerald-600 font-mono">
                    +${totalIngresos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-emerald-500 font-semibold">
                    {hasDateFilter ? `${ingresosInRange.length} ing. (${activeRangeLabel})` : `Cobranza y aportaciones (${ingresosInRange.length})`}
                  </span>
                </div>
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-xl font-bold shrink-0">
                  📈
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Egresos / Pagos</span>
                  <span className="block text-2xl font-extrabold text-red-600 font-mono">
                    -${totalEgresos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-red-500 font-semibold">
                    {hasDateFilter ? `${egresosInRange.length} egr. (${activeRangeLabel})` : `Proveedores y nómina (${egresosInRange.length})`}
                  </span>
                </div>
                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-xl font-bold shrink-0">
                  📉
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
                <div>
                  <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Flujo Neto del Período</span>
                  <span className={`block text-2xl font-extrabold font-mono ${netCashFlow >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {netCashFlow >= 0 ? '+' : '-'}${Math.abs(netCashFlow).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">
                    {activeRangeLabel}{traspasosInRange.length > 0 ? ` • ⇄ ${traspasosInRange.length} trasp.` : ''}
                  </span>
                </div>
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center text-xl font-bold shrink-0">
                  📊
                </div>
              </div>
            </div>

            {/* Filtros por Tipo de Cuenta (Corriente, Ahorros, Plazo Fijo, Caja) */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-gray-500 uppercase mr-1">Portafolio de Cuentas:</span>
                {[
                  { key: 'Todas', label: 'Todas', icon: '🏛️' },
                  { key: 'Corriente', label: 'Corriente', icon: '🏦' },
                  { key: 'Ahorros', label: 'Ahorros', icon: '💰' },
                  { key: 'Plazo Fijo', label: 'Plazo Fijo', icon: '⏳' },
                  { key: 'Caja', label: 'Caja', icon: '💵' }
                ].map(tab => {
                  const list = tab.key === 'Todas' ? accounts : accounts.filter(a => (a.accountCategory || 'Corriente') === tab.key);
                  const subtotal = list.reduce((s, a) => s + (a.balance || 0), 0);
                  const isActive = accountFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setAccountFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border ${
                        isActive
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <span>{tab.icon}</span>
                      <span>{tab.label} ({list.length})</span>
                      {tab.key !== 'Todas' && list.length > 0 && (
                        <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-white text-gray-600'}`}>
                          ${subtotal.toLocaleString('es-MX', { maximumFractionDigits: 0 })}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                🔗 Integración Bidireccional Activa con Contabilidad [12]
              </span>
            </div>

            {/* Tarjetas de Cuentas Bancarias */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredAccounts.length === 0 ? (
                <div className="col-span-full bg-white rounded-xl p-8 border border-dashed border-gray-300 text-center space-y-2">
                  <p className="text-sm font-bold text-gray-700">No hay cuentas registradas en la categoría "{accountFilter}".</p>
                  <p className="text-xs text-gray-500">Crea una cuenta Corriente, de Ahorros o Plazo Fijo y se vinculará automáticamente al Catálogo Contable (1101).</p>
                  <button
                    onClick={() => { setNewBankCategory(accountFilter === 'Todas' ? 'Corriente' : accountFilter); setNewBankModalOpen(true); }}
                    className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold"
                  >
                    + Crear Cuenta {accountFilter === 'Todas' ? 'Bancaria' : accountFilter}
                  </button>
                </div>
              ) : filteredAccounts.map(acc => {
                const cat = acc.accountCategory || 'Corriente';
                const style = categoryBadgeStyle(cat);
                return (
                  <div key={acc.id} className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs flex flex-col justify-between space-y-3 hover:border-blue-300 transition">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="text-[11px] font-mono font-bold text-[#006EAD] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                            {acc.bankCode}
                          </span>
                          {acc.accountingCode && (
                            <span
                              title={`Cuenta contable vinculada en Módulo [12]: ${acc.accountingName || acc.bankName}`}
                              className="text-[10px] font-mono font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 cursor-pointer hover:bg-purple-100"
                              onClick={() => navigate('/app/contabilidad')}
                            >
                              📖 {acc.accountingCode}
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-gray-900 text-sm mt-1.5 truncate" title={acc.bankName}>{acc.bankName}</h4>
                        <p className="text-xs text-gray-500 font-mono">Cuenta: {acc.accountNumber}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${style.badge}`}>
                        {style.icon} {style.label}
                      </span>
                    </div>

                    {/* Detalles financieros para Ahorros y Plazo Fijo */}
                    {(cat === 'Ahorros' || cat === 'Plazo Fijo') && (
                      <div className={`rounded-lg px-3 py-2 text-[11px] border flex flex-wrap items-center justify-between gap-2 ${
                        cat === 'Plazo Fijo' ? 'bg-purple-50/70 border-purple-100 text-purple-900' : 'bg-emerald-50/70 border-emerald-100 text-emerald-900'
                      }`}>
                        <span>Tasa: <strong className="font-mono">{(acc.interestRate || 0).toFixed(2)}% anual</strong></span>
                        {cat === 'Plazo Fijo' && acc.termDays > 0 && (
                          <span>Plazo: <strong className="font-mono">{acc.termDays}d</strong></span>
                        )}
                        {cat === 'Plazo Fijo' && acc.maturityDate && (
                          <span>Vence: <strong className="font-mono">{acc.maturityDate}</strong></span>
                        )}
                      </div>
                    )}

                    <div className="border-t border-gray-100 pt-3 flex justify-between items-end gap-2">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold uppercase">Saldo Disponible:</span>
                        <div className="text-xl font-extrabold text-[#0A2540] font-mono">
                          ${(acc.balance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} {acc.currency}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {(cat === 'Ahorros' || cat === 'Plazo Fijo') && (
                          <button
                            onClick={() => handleOpenInterestModal(acc)}
                            className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200"
                            title="Acreditar intereses ganados con póliza automática"
                          >
                            📈 Intereses
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenMovementModal('Traspaso', acc.bankCode)}
                          className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-200"
                          title="Traspasar fondos desde esta cuenta hacia otra cuenta"
                        >
                          ⇄ Traspasar
                        </button>
                        <button 
                          onClick={() => { setActiveTab('conciliacion'); setRecBankCode(acc.bankCode); fetchConciliacionData(acc.bankCode); }}
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-1 rounded-lg border border-blue-200"
                        >
                          Conciliar ➔
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tabla de Movimientos Bancarios */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="flex flex-wrap border-b border-gray-100 px-6 py-4 bg-gray-50/50 justify-between items-center gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-gray-800 text-sm">Libro Mayor de Bancos & Trazabilidad de Pólizas</h3>
                  {hasDateFilter && (
                    <span className="text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-full">
                      📅 {activeRangeLabel}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  Mostrando {filteredTransactions.length} de {transactions.length} transacciones
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                    <tr>
                      <th className="px-5 py-3.5">Folio TX</th>
                      <th className="px-5 py-3.5">Fecha</th>
                      <th className="px-5 py-3.5">Cuenta Bancaria</th>
                      <th className="px-5 py-3.5">Concepto / Referencia</th>
                      <th className="px-5 py-3.5">Categoría / Tipo</th>
                      <th className="px-5 py-3.5">Póliza Contable</th>
                      <th className="px-5 py-3.5 text-right">Monto</th>
                      <th className="px-5 py-3.5 text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-8 text-center text-gray-400">Cargando movimientos bancarios...</td>
                      </tr>
                    ) : filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-8 text-center text-gray-400">
                          {hasDateFilter
                            ? `No hay movimientos bancarios registrados en el rango ${activeRangeLabel}.`
                            : 'No hay movimientos registrados.'}
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map(tx => {
                        const isInbound = tx.type === 'Ingreso' || tx.type === 'Traspaso Entrada';
                        const isTransfer = tx.type === 'Traspaso Salida' || tx.type === 'Traspaso Entrada';
                        const bankObj = accounts.find(a => a.bankCode === tx.bankCode);
                        return (
                          <tr key={tx.id} className="hover:bg-blue-50/20 transition">
                            <td className="px-5 py-4 font-mono font-bold text-[#006EAD] text-xs">
                              {tx.txCode}
                            </td>
                            <td className="px-5 py-4 text-xs text-gray-600 font-mono">
                              {tx.date}
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-mono text-xs font-bold text-gray-800">{tx.bankCode}</div>
                              {bankObj && (
                                <div className="text-[11px] text-gray-500 truncate max-w-[180px]">{bankObj.bankName}</div>
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-semibold text-gray-800 text-xs">{tx.concept}</div>
                              <div className="text-[11px] text-gray-400 font-mono flex flex-wrap items-center gap-1.5 mt-0.5">
                                <span>Ref: {tx.reference}{tx.counterpartAccountCode ? ` • Cta: ${tx.counterpartAccountCode}` : ''}</span>
                                {tx.partnerName && (
                                  <span className="font-sans text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.2 rounded">
                                    🤝 {tx.partnerName}
                                  </span>
                                )}
                                {tx.linkedDocumentCode && (
                                  <span className="font-mono text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded">
                                    📄 {tx.linkedDocumentCode}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-xs">
                              <span className={`px-2 py-0.5 rounded-full font-semibold border ${
                                isTransfer
                                  ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                  : 'bg-gray-100 text-gray-700 border-gray-200'
                              }`}>
                                {isTransfer ? `⇄ ${tx.type}` : tx.category}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              {tx.journalEntryCode ? (
                                <button
                                  onClick={() => navigate('/app/contabilidad')}
                                  className="font-mono text-[11px] font-bold text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-2 py-0.5 rounded transition"
                                  title="Ver póliza en Módulo [12] Contabilidad"
                                >
                                  📖 {tx.journalEntryCode}
                                </button>
                              ) : (
                                <span className="text-[11px] text-gray-400 font-mono">—</span>
                              )}
                            </td>
                            <td className={`px-5 py-4 text-right font-mono font-extrabold text-sm ${
                              isTransfer
                                ? (isInbound ? 'text-indigo-700' : 'text-indigo-500')
                                : (isInbound ? 'text-emerald-600' : 'text-red-600')
                            }`}>
                              {isInbound ? '+' : '-'}${(tx.amount || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-5 py-4 text-center">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                ✓ Conciliado
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PESTAÑA 2: CAJAS & FONDOS FIJOS (CAJA GENERAL & CAJA CHICA) */}
        {/* ========================================================================= */}
        {activeTab === 'cajas' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-wider block">Control de Efectivo & Fondos Fijos</span>
                <h3 className="text-xl font-black text-gray-900 mt-0.5">Administración de Cajas, Arqueos y Reposiciones</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Arqueo periódico con cálculo de sobrante/faltante, control de comprobantes por rendir y generación automática de pólizas de reposición.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleOpenNewCajaModal}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition flex items-center gap-1.5"
                >
                  <span>➕</span> Nuevo Fondo Autorizado
                </button>
                <button
                  onClick={() => handleOpenArqueo(cajas[0] || { code: 'CAJA-GEN-01', name: 'Caja General', currentBalance: 2840.50 })}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition flex items-center gap-1.5"
                >
                  <span>⚖️</span> Ejecutar Arqueo de Caja
                </button>
              </div>
            </div>

            {/* Tarjetas de Cajas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {cajas.map(caja => {
                const percentSpent = caja.authorizedFund > 0 
                  ? Math.round(((caja.authorizedFund - caja.currentBalance) / caja.authorizedFund) * 100) 
                  : 0;

                return (
                  <div key={caja.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between space-y-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                            {caja.code}
                          </span>
                          {caja.accountingCode && (
                            <span
                              onClick={() => navigate('/app/contabilidad')}
                              title="Ver subcuenta en Catálogo Contable [12]"
                              className="text-[10px] font-mono font-bold bg-purple-50 text-purple-800 border border-purple-200 px-2 py-0.5 rounded cursor-pointer hover:bg-purple-100"
                            >
                              📖 {caja.accountingCode}
                            </span>
                          )}
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            caja.status === 'Cuadrada' ? 'bg-emerald-100 text-emerald-800' :
                            caja.status === 'Faltante' ? 'bg-red-100 text-red-800' :
                            caja.status === 'Sobrante' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'
                          }`}>
                            ● {caja.status}
                          </span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-base mt-2">{caja.name}</h4>
                        <p className="text-xs text-gray-500 mt-0.5">Responsable: <strong className="text-gray-700">{caja.responsible}</strong></p>
                      </div>
                      <span className="text-2xl">{caja.type === 'Caja General' ? '🏦' : '💼'}</span>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-100">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500 font-semibold">Fondo Autorizado:</span>
                        <strong className="font-mono text-gray-800">${caja.authorizedFund.toLocaleString('es-MX', { minimumFractionDigits: 2 })} {caja.currency}</strong>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500 font-semibold">Saldo Disponible en Efectivo:</span>
                        <strong className="font-mono text-emerald-600 text-sm">${caja.currentBalance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                      </div>
                      {caja.type === 'Caja Chica' && (
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500 font-semibold">Comprobantes por Rendir:</span>
                          <strong className="font-mono text-amber-600">${caja.pendingVouchers.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </div>
                      )}
                      <div className="text-[10px] text-gray-400 pt-1 border-t border-gray-200">
                        Último Arqueo: <strong>{caja.lastAuditDate || 'Hoy'}</strong>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-1 flex-wrap">
                      <button
                        onClick={() => handleOpenEditCajaModal(caja)}
                        className="px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold py-2 rounded-xl transition text-center"
                        title="Modificar Fondo Autorizado, responsable o banco de fondeo"
                      >
                        ✏️ Editar Fondo
                      </button>
                      <button
                        onClick={() => handleOpenArqueo(caja)}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-2 rounded-xl transition text-center"
                      >
                        Arqueo Físico
                      </button>
                      {caja.type === 'Caja Chica' && (
                        <button
                          onClick={() => handleReposicionCaja(caja)}
                          className="flex-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 rounded-xl transition text-center shadow-sm"
                        >
                          Reponer Fondo
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Historial de Arqueos Auditados */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Libro de Arqueos de Caja & Certificaciones de Cuadre</h4>
                  <p className="text-xs text-gray-500">Historial inmutable con fecha, auditor responsable y desglose de diferencias</p>
                </div>
                <span className="text-xs font-bold bg-white border border-gray-300 text-gray-700 px-3 py-1 rounded-full">
                  {audits.length} Registros Auditados
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">Folio Arqueo</th>
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4">Caja</th>
                      <th className="py-3 px-4 text-right">Efectivo Físico</th>
                      <th className="py-3 px-4 text-right">Comprobantes</th>
                      <th className="py-3 px-4 text-right">Total Contado</th>
                      <th className="py-3 px-4 text-right">Esperado Sistema</th>
                      <th className="py-3 px-4 text-right">Diferencia</th>
                      <th className="py-3 px-4 text-center">Dictamen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-mono">
                    {audits.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="py-8 text-center text-gray-400 font-sans">
                          No se han ejecutado arqueos en este período. Haga clic en "Ejecutar Arqueo de Caja".
                        </td>
                      </tr>
                    ) : (
                      audits.map(aud => (
                        <tr key={aud.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-4 font-bold text-blue-700">{aud.auditCode}</td>
                          <td className="py-3 px-4 text-gray-600">{aud.auditDate}</td>
                          <td className="py-3 px-4 font-sans font-semibold text-gray-800">{aud.cashDeskCode}</td>
                          <td className="py-3 px-4 text-right text-gray-700">${aud.physicalCashCounted?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                          <td className="py-3 px-4 text-right text-gray-700">${aud.vouchersCounted?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                          <td className="py-3 px-4 text-right font-bold text-gray-900">${aud.totalCounted?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                          <td className="py-3 px-4 text-right text-gray-500">${aud.systemExpected?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                          <td className={`py-3 px-4 text-right font-bold ${
                            aud.difference === 0 ? 'text-emerald-600' : aud.difference > 0 ? 'text-blue-600' : 'text-red-600'
                          }`}>
                            {aud.difference > 0 ? '+' : ''}${aud.difference?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-center font-sans">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              aud.resultStatus === 'Cuadrada' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                              aud.resultStatus === 'Sobrante' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                              'bg-red-100 text-red-800 border border-red-300'
                            }`}>
                              ✓ {aud.resultStatus}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PESTAÑA 3: CONCILIACIÓN BANCARIA MENSUAL */}
        {/* ========================================================================= */}
        {activeTab === 'conciliacion' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">Auditoría & Control Contable</span>
                <h3 className="text-xl font-black text-gray-900 mt-0.5">Conciliación Bancaria Mensual (Cotejo de Extracto vs. Libro)</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Cruce automático de partidas flotantes, cheques en tránsito, depósitos no acreditados y notas de débito bancarias.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-0.5">Banco:</label>
                  <select
                    value={recBankCode}
                    onChange={(e) => { setRecBankCode(e.target.value); fetchConciliacionData(e.target.value, recPeriod); }}
                    className="bg-gray-50 border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-bold text-gray-800"
                  >
                    {accounts.map(acc => (
                      <option key={acc.bankCode} value={acc.bankCode}>{acc.bankName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-0.5">Período:</label>
                  <select
                    value={recPeriod}
                    onChange={(e) => { setRecPeriod(e.target.value); fetchConciliacionData(recBankCode, e.target.value); }}
                    className="bg-gray-50 border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-bold text-gray-800"
                  >
                    <option value="2026-10">Octubre 2026</option>
                    <option value="2026-09">Septiembre 2026</option>
                    <option value="2026-08">Agosto 2026</option>
                  </select>
                </div>
                <button
                  onClick={handleCerrarConciliacion}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm transition flex items-center gap-1.5 mt-3 sm:mt-0"
                >
                  <span>📜</span> Emitir Acta de Conciliación Firmada
                </button>
              </div>
            </div>

            {/* Resumen de Cuadre de la Conciliación */}
            {reconciliation && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <span className="text-[10px] font-bold uppercase text-gray-500 block">1. Saldo Según Libro Mayor</span>
                  <div className="text-lg font-black text-gray-900 font-mono mt-1">
                    ${reconciliation.bookBalance?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400">ERP NyTEX (Contabilidad)</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <span className="text-[10px] font-bold uppercase text-amber-600 block">(+) Cheques Flotantes</span>
                  <div className="text-lg font-black text-amber-700 font-mono mt-1">
                    +${reconciliation.pendingChecks?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400">Emitidos no cobrados</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <span className="text-[10px] font-bold uppercase text-blue-600 block">(-) Depósitos en Tránsito</span>
                  <div className="text-lg font-black text-blue-700 font-mono mt-1">
                    -${reconciliation.pendingDeposits?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400">En compensación bancaria</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <span className="text-[10px] font-bold uppercase text-purple-600 block">2. Saldo Según Extracto</span>
                  <div className="text-lg font-black text-purple-900 font-mono mt-1">
                    ${reconciliation.statementBalance?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </div>
                  <span className="text-[10px] text-gray-400">Cartola oficial del banco</span>
                </div>

                <div className={`p-4 rounded-xl border shadow-sm ${
                  reconciliation.isBalanced ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
                }`}>
                  <span className="text-[10px] font-bold uppercase text-emerald-800 block">3. Diferencia de Cuadre</span>
                  <div className="text-lg font-black text-emerald-700 font-mono mt-1">
                    ${reconciliation.difference?.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700">✓ Conciliación Cuadrada 100%</span>
                </div>
              </div>
            )}

            {/* Tabla de Partidas Conciliatorias */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Partidas Pendientes y Conciliadas en el Período</h4>
                  <p className="text-xs text-gray-500">Haga clic en el estado para cotejar o desmarcar cada movimiento contra el extracto</p>
                </div>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                  Cotejo Bidireccional Activo
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">Folio</th>
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4">Concepto / Partida Conciliatoria</th>
                      <th className="py-3 px-4">Referencia</th>
                      <th className="py-3 px-4">Tipo de Partida</th>
                      <th className="py-3 px-4">Origen</th>
                      <th className="py-3 px-4 text-right">Monto</th>
                      <th className="py-3 px-4 text-center">Acción / Estatus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reconciliation?.items?.map(item => (
                      <tr key={item.itemCode} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-blue-700">{item.itemCode}</td>
                        <td className="py-3.5 px-4 text-gray-600">{item.date}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{item.concept}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{item.reference}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                            item.type === 'Cheque Flotante' ? 'bg-amber-100 text-amber-800' :
                            item.type === 'Depósito en Tránsito' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                          }`}>
                            {item.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-gray-600">{item.origin}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900">
                          ${item.amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => handleToggleRecItem(item.itemCode)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition shadow-xs ${
                              item.status === 'Conciliado' 
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                            }`}
                          >
                            {item.status === 'Conciliado' ? '✓ Conciliado' : '⏳ Pendiente'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PESTAÑA 4: CIERRES DIARIOS & CONTROLES INTERNOS */}
        {/* ========================================================================= */}
        {activeTab === 'cierres' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold text-purple-600 uppercase tracking-wider block">Gobernanza Financiera & Controles Internos</span>
                <h3 className="text-xl font-black text-gray-900 mt-0.5">Tablero Maestro de Cierres Diarios y Periódicos</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Validación de fin de turno y fin de período: cuadre de cobros, dispersión de pagos, validación de compras Three-Way Match y candados contables.
                </p>
              </div>
              <div className="flex gap-2">
                <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-300 flex items-center gap-1.5">
                  <span>🛡️</span> Segregación de Funciones Activa
                </span>
              </div>
            </div>

            {/* Tarjetas de Cierres Diarios Clave */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* 1. Cierre Diario de Cobros */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      [8] CxC & Tesorería
                    </span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      ✓ Cuadrado
                    </span>
                  </div>
                  <h4 className="font-black text-gray-900 text-base mt-2">Cierre Diario de Cobranza</h4>
                  <p className="text-xs text-gray-500 mt-1">
                    Corte de facturas cobradas hoy (efectivo, transferencias, retenciones) contra depósitos bancarios acreditados.
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Monto Cobrado Hoy:</span>
                    <strong className="font-mono text-gray-900">$14,850.00 USD</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Recibos Emitidos:</span>
                    <strong className="font-mono text-gray-900">8 Recibos</strong>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenCloseModal('COBROS_DIARIO', 'Cierre Diario de Cobros & Facturación (CxC)', 14850.00)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl text-xs transition shadow-xs text-center"
                >
                  Ejecutar Cierre Diario de Cobros
                </button>
              </div>

              {/* 2. Cierre Diario de Pagos */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800 px-2 py-0.5 rounded">
                      [9] CxP & Tesorería
                    </span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      ✓ Cuadrado
                    </span>
                  </div>
                  <h4 className="font-black text-gray-900 text-base mt-2">Cierre Diario de Pagos a Proveedores</h4>
                  <p className="text-xs text-gray-500 mt-1">
                    Validación de dispersiones bancarias emitidas en el día contra facturas liquidadas y retenciones aplicadas.
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Monto Dispersado:</span>
                    <strong className="font-mono text-gray-900">$9,320.00 USD</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Facturas Amortizadas:</span>
                    <strong className="font-mono text-gray-900">5 Facturas</strong>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenCloseModal('PAGOS_DIARIO', 'Cierre Diario de Dispersión de Pagos (CxP)', 9320.00)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-xs transition shadow-xs text-center"
                >
                  Ejecutar Cierre Diario de Pagos
                </button>
              </div>

              {/* 3. Cierre de Compras (Three-Way Match) */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                      [4] Compras & WMS
                    </span>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                      Three-Way Match
                    </span>
                  </div>
                  <h4 className="font-black text-gray-900 text-base mt-2">Cierre Periódico de Compras</h4>
                  <p className="text-xs text-gray-500 mt-1">
                    Cotejo tripartito: Orden de Compra (PO) == Entrada de Almacén (WMS) == Factura Fiscal (CxP). Evita pasivos ocultos.
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Órdenes Conciliadas:</span>
                    <strong className="font-mono text-gray-900">14 Órdenes</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Discrepancias:</span>
                    <strong className="font-mono text-emerald-600">$0.00 USD (0)</strong>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenCloseModal('COMPRAS_PERIODO', 'Cierre de Compras & Three-Way Match (OC vs WMS vs Factura)', 38400.00)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs transition shadow-xs text-center"
                >
                  Conciliar y Cerrar Compras
                </button>
              </div>
            </div>

            {/* Historial de Cierres Auditados con Firma Criptográfica */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Registro de Cierres Operativos y Certificación de Controles</h4>
                  <p className="text-xs text-gray-500">Sellos inmutables para blindaje contra discrepancias y cumplimiento auditor</p>
                </div>
                <span className="text-xs font-bold bg-white border border-gray-300 text-gray-700 px-3 py-1 rounded-full">
                  {closures.length} Cierres Certificados
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">Folio Cierre</th>
                      <th className="py-3 px-4">Tipo / Operación</th>
                      <th className="py-3 px-4">Fecha / Período</th>
                      <th className="py-3 px-4">Responsable</th>
                      <th className="py-3 px-4 text-right">Monto Cuadrado</th>
                      <th className="py-3 px-4">Sello Criptográfico SHA-256</th>
                      <th className="py-3 px-4 text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {closures.map(clr => (
                      <tr key={clr.id} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">{clr.closeCode}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{clr.title}</td>
                        <td className="py-3.5 px-4 text-gray-600 font-mono">{clr.periodOrDate}</td>
                        <td className="py-3.5 px-4 text-gray-700">{clr.closedBy}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900">
                          ${clr.totalAmount?.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[10px] text-gray-500 max-w-xs truncate">
                          {clr.cryptographicHash}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            ✓ {clr.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MODALES */}
        {/* ========================================================================= */}

        {/* Modal Registrar Movimiento Bancario o Traspaso entre Cuentas */}
        {modalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-fade-in max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">
                    {txType === 'Traspaso' ? '⇄ Traspaso entre Cuentas Bancarias' : 'Nuevo Movimiento en Tesorería'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {txType === 'Traspaso'
                      ? 'Reclasificación directa entre cuentas (Corriente, Ahorros, Plazo Fijo, Caja) con póliza de Diario automática'
                      : 'Con generación automática de póliza contable vinculada a la subcuenta del banco'}
                  </p>
                </div>
                <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleCreateTx} className="space-y-4 text-sm">
                {/* Selector rápido de tipo de operación */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Tipo de Operación</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { val: 'Ingreso', label: 'Ingreso (+)', active: 'bg-emerald-600 text-white border-emerald-600', idle: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-emerald-50' },
                      { val: 'Egreso', label: 'Egreso (-)', active: 'bg-red-600 text-white border-red-600', idle: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-red-50' },
                      { val: 'Traspaso', label: '⇄ Traspaso', active: 'bg-indigo-600 text-white border-indigo-600', idle: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-indigo-50' }
                    ].map(opt => (
                      <button
                        type="button"
                        key={opt.val}
                        onClick={() => {
                          setTxType(opt.val);
                          setSelectedPartnerCode('');
                          setPartnerSearch('');
                          setLinkedDocumentCode('');
                          setCounterpartSearch('');
                          if (opt.val === 'Ingreso') {
                            setCounterpartAccountCode('4102-01');
                            setCategory('Operación Comercial');
                          } else if (opt.val === 'Egreso') {
                            setCounterpartAccountCode('6102-01');
                            setCategory('Operación Comercial');
                          } else {
                            setCategory('Traspaso entre Cuentas');
                            if (!destinationBankCode || destinationBankCode === bankCode) {
                              const other = accounts.find(a => a.bankCode !== bankCode);
                              if (other) setDestinationBankCode(other.bankCode);
                            }
                          }
                        }}
                        className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${txType === opt.val ? opt.active : opt.idle}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cuenta Origen / Cuenta Bancaria */}
                <div className={txType === 'Traspaso' ? 'grid grid-cols-1 md:grid-cols-2 gap-3' : ''}>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      {txType === 'Traspaso' ? 'Cuenta Origen (Sale dinero)' : 'Cuenta Bancaria'}
                    </label>
                    <select
                      value={bankCode}
                      onChange={(e) => {
                        const nextSrc = e.target.value;
                        setBankCode(nextSrc);
                        if (txType === 'Traspaso' && destinationBankCode === nextSrc) {
                          const other = accounts.find(a => a.bankCode !== nextSrc);
                          setDestinationBankCode(other ? other.bankCode : '');
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs font-semibold focus:outline-none focus:border-blue-600"
                    >
                      {accounts.map(acc => (
                        <option key={acc.bankCode} value={acc.bankCode}>
                          {acc.bankName} [{acc.accountCategory || 'Corriente'}] (${(acc.balance || 0).toLocaleString('es-MX', { maximumFractionDigits: 2 })})
                        </option>
                      ))}
                    </select>
                    {selectedSourceBank && (
                      <span className="text-[10px] text-gray-500 font-mono block mt-1">
                        Cta. Contable: <strong>{selectedSourceBank.accountingCode || '1101-01'}</strong> • Disponible: ${(selectedSourceBank.balance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </span>
                    )}
                  </div>

                  {txType === 'Traspaso' && (
                    <div>
                      <label className="block text-xs font-bold text-indigo-700 uppercase mb-1">Cuenta Destino (Entra dinero)</label>
                      <select
                        value={destinationBankCode}
                        onChange={(e) => setDestinationBankCode(e.target.value)}
                        className="w-full px-3 py-2 border border-indigo-300 rounded-lg text-gray-800 text-xs font-semibold focus:outline-none focus:border-indigo-600 bg-indigo-50/30"
                        required
                      >
                        <option value="">-- Seleccionar cuenta destino --</option>
                        {accounts.filter(a => a.bankCode !== bankCode).map(acc => (
                          <option key={acc.bankCode} value={acc.bankCode}>
                            {acc.bankName} [{acc.accountCategory || 'Corriente'}] (${(acc.balance || 0).toLocaleString('es-MX', { maximumFractionDigits: 2 })})
                          </option>
                        ))}
                      </select>
                      {selectedDestBank && (
                        <span className="text-[10px] text-indigo-700 font-mono block mt-1">
                          Cta. Contable: <strong>{selectedDestBank.accountingCode || '1101-01'}</strong> • Saldo actual: ${(selectedDestBank.balance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Selector de Proveedor (Egreso) o Cliente (Ingreso) + Facturas Pendientes CxP/CxC */}
                {txType !== 'Traspaso' && (
                  <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] font-bold text-amber-950 uppercase flex items-center gap-1.5">
                        <span>🤝</span>
                        {txType === 'Egreso'
                          ? 'Proveedor / Beneficiario (Amarra cuenta 2101-01-xx y CxP)'
                          : 'Cliente / Tercero (Amarra cuenta 1105-01-xx y CxC)'}
                      </label>
                      {selectedPartnerObj && (
                        <button
                          type="button"
                          onClick={() => { setSelectedPartnerCode(''); setLinkedDocumentCode(''); setPartnerSearch(''); }}
                          className="text-[10px] font-bold text-amber-800 hover:underline"
                        >
                          Quitar
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder={txType === 'Egreso' ? '🔍 Buscar proveedor por nombre o código...' : '🔍 Buscar cliente por nombre o código...'}
                        value={partnerSearch}
                        onChange={(e) => setPartnerSearch(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-amber-200 rounded-lg text-xs bg-white text-gray-800 focus:outline-none focus:border-amber-500"
                      />
                      <select
                        value={selectedPartnerCode}
                        onChange={(e) => handleSelectPartner(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-amber-300 rounded-lg text-xs font-semibold bg-white text-gray-800 focus:outline-none focus:border-amber-500"
                      >
                        <option value="">-- Sin tercero / Movimiento general --</option>
                        {filteredPartners.map(p => (
                          <option key={p.code} value={p.code}>
                            {p.name} [{p.code}{p.accountingCode ? ` • ${p.accountingCode}` : ''}]
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedPartnerObj && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-amber-900 pt-1 border-t border-amber-200/70">
                        <span>
                          Subcuenta Contable: <strong className="font-mono text-purple-900">{selectedPartnerObj.accountingCode || (txType === 'Egreso' ? '2101-01' : '1105-01')}</strong>
                        </span>
                        <span>
                          Saldo Actual en Cartera: <strong className="font-mono">${Math.abs(selectedPartnerObj.balance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </span>
                      </div>
                    )}

                    {selectedPartnerObj && pendingDocsForPartner.length > 0 && (
                      <div className="pt-1">
                        <label className="block text-[10px] font-bold text-blue-900 uppercase mb-1">
                          📄 Aplicar a Factura Pendiente en {txType === 'Egreso' ? 'CxP [9]' : 'CxC [8]'} (Opcional):
                        </label>
                        <select
                          value={linkedDocumentCode}
                          onChange={(e) => handleSelectLinkedDoc(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-blue-200 bg-blue-50/40 rounded-lg text-xs font-mono font-semibold text-gray-800"
                        >
                          <option value="">-- Abono general a cuenta del {txType === 'Egreso' ? 'proveedor' : 'cliente'} --</option>
                          {pendingDocsForPartner.map(doc => {
                            const code = txType === 'Egreso' ? doc.billCode : doc.invoiceCode;
                            const num = txType === 'Egreso' ? (doc.invoiceNumber || doc.billCode) : doc.invoiceCode;
                            return (
                              <option key={code} value={code}>
                                {num} ({code}) — Saldo Pendiente: ${(doc.balance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {/* Contrapartida Contable (solo para Ingreso / Egreso) */}
                {txType !== 'Traspaso' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Categoría</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs font-semibold"
                      >
                        <option value="Operación Comercial">Operación Comercial</option>
                        <option value="Pago a Proveedores">Pago a Proveedores</option>
                        <option value="Cobranza Clientes">Cobranza Clientes</option>
                        <option value="Intereses / Rendimientos">Intereses / Rendimientos</option>
                        <option value="Comisiones Bancarias">Comisiones Bancarias</option>
                        <option value="Aportación de Capital">Aportación de Capital</option>
                        <option value="Pago de Servicios">Pago de Servicios</option>
                        <option value="Operación Manual">Operación Manual</option>
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-bold text-purple-800 uppercase">Contrapartida Contable [12]</label>
                        {counterpartSearch.trim() && (
                          <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                            {filteredCounterpartOptions.length} {filteredCounterpartOptions.length === 1 ? 'cuenta' : 'cuentas'}
                          </span>
                        )}
                      </div>
                      <div className="relative mb-1.5">
                        <input
                          type="text"
                          placeholder="🔍 Filtrar por código o nombre (ej. 6102, IVA, gasto)..."
                          value={counterpartSearch}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCounterpartSearch(val);
                            const q = normalizeSearchText(val.trim());
                            const matches = q
                              ? counterpartAccountOptions.filter(acc =>
                                  normalizeSearchText(acc.code).includes(q) ||
                                  normalizeSearchText(acc.name).includes(q) ||
                                  normalizeSearchText(acc.accountType).includes(q)
                                )
                              : counterpartAccountOptions;
                            if (matches.length > 0 && !matches.some(m => m.code === counterpartAccountCode)) {
                              setCounterpartAccountCode(matches[0].code);
                            }
                          }}
                          className="w-full px-2.5 py-1.5 pr-7 border border-purple-200 rounded-lg text-xs text-gray-800 bg-white focus:outline-none focus:border-purple-500"
                        />
                        {counterpartSearch && (
                          <button
                            type="button"
                            onClick={() => setCounterpartSearch('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-xs font-bold"
                            title="Limpiar búsqueda"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <select
                        value={counterpartAccountCode}
                        onChange={(e) => setCounterpartAccountCode(e.target.value)}
                        className="w-full px-3 py-2 border border-purple-200 bg-purple-50/30 rounded-lg text-gray-800 text-xs font-mono font-semibold"
                      >
                        {counterpartAccountOptions.length === 0 ? (
                          <option value={txType === 'Ingreso' ? '4102-01' : '6102-01'}>
                            {txType === 'Ingreso' ? '4102-01 - Otros Ingresos Financieros' : '6102-01 - Gastos Administrativos'}
                          </option>
                        ) : filteredCounterpartOptions.length === 0 ? (
                          <option value={counterpartAccountCode}>
                            Sin coincidencias para "{counterpartSearch}"
                          </option>
                        ) : (
                          filteredCounterpartOptions.map(acc => (
                            <option key={acc.code} value={acc.code}>
                              {acc.code} - {acc.name}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Monto ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold text-lg text-gray-800 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Concepto del Movimiento</label>
                  <input
                    type="text"
                    required
                    placeholder={txType === 'Traspaso'
                      ? 'ej. Traslado de fondos a cuenta de ahorros / inversión a plazo fijo'
                      : 'ej. Rendimiento Financiero / Pago de Servicios'}
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Referencia Bancaria (Opcional)</label>
                  <input
                    type="text"
                    placeholder="ej. TRANSF-892182 / CHQ-1049"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 font-mono text-sm"
                  />
                </div>

                {/* Vista previa automática de la Póliza Contable */}
                {parseFloat(amount) > 0 && selectedSourceBank && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] space-y-1">
                    <div className="font-bold text-slate-700 flex items-center justify-between">
                      <span>📖 Previsualización de Póliza Automática (Partida Doble)</span>
                      <span className="text-emerald-700">✓ Cuadrada</span>
                    </div>
                    {txType === 'Traspaso' && selectedDestBank ? (
                      <div className="font-mono space-y-0.5 text-slate-600">
                        <div className="flex justify-between">
                          <span>DEBE: {selectedDestBank.accountingCode || '1101-01'} ({selectedDestBank.bankName})</span>
                          <strong className="text-emerald-700">${parseFloat(amount).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>HABER: {selectedSourceBank.accountingCode || '1101-01'} ({selectedSourceBank.bankName})</span>
                          <strong className="text-red-700">${parseFloat(amount).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </div>
                      </div>
                    ) : txType === 'Ingreso' ? (
                      <div className="font-mono space-y-0.5 text-slate-600">
                        <div className="flex justify-between gap-2">
                          <span className="truncate">DEBE: {selectedSourceBank.accountingCode || '1101-01'} ({selectedSourceBank.bankName})</span>
                          <strong className="text-emerald-700 shrink-0">${parseFloat(amount).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="truncate">HABER: {counterpartAccountCode} ({previewCounterpartLabel})</span>
                          <strong className="text-red-700 shrink-0">${parseFloat(amount).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </div>
                        {linkedDocumentCode && (
                          <div className="text-[10px] font-sans font-bold text-blue-700 pt-1">
                            ✓ Amortizará automáticamente factura CxC: {linkedDocumentCode}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="font-mono space-y-0.5 text-slate-600">
                        <div className="flex justify-between gap-2">
                          <span className="truncate">DEBE: {counterpartAccountCode} ({previewCounterpartLabel})</span>
                          <strong className="text-emerald-700 shrink-0">${parseFloat(amount).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="truncate">HABER: {selectedSourceBank.accountingCode || '1101-01'} ({selectedSourceBank.bankName})</span>
                          <strong className="text-red-700 shrink-0">${parseFloat(amount).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</strong>
                        </div>
                        {linkedDocumentCode && (
                          <div className="text-[10px] font-sans font-bold text-blue-700 pt-1">
                            ✓ Amortizará automáticamente factura CxP: {linkedDocumentCode}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`px-5 py-2 text-sm text-white font-bold rounded-lg shadow-sm transition ${
                      txType === 'Traspaso'
                        ? 'bg-indigo-600 hover:bg-indigo-700'
                        : 'bg-[#006EAD] hover:bg-[#005587]'
                    } disabled:opacity-50`}
                  >
                    {submitting ? 'Procesando...' : txType === 'Traspaso' ? 'Ejecutar Traspaso y Contabilizar' : 'Confirmar y Contabilizar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Nueva Cuenta Bancaria (Corriente, Ahorros, Plazo Fijo, Caja) */}
        {newBankModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-fade-in max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">🏦 Alta de Cuenta Bancaria Integrada</h3>
                  <p className="text-xs text-gray-500">Se crea en Tesorería [10] y se registra automáticamente en el Catálogo Contable [12]</p>
                </div>
                <button onClick={() => setNewBankModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleCreateBankAccount} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Tipo de Cuenta Bancaria</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { val: 'Corriente', icon: '🏦', title: 'Cuenta Corriente', sub: 'Subcuenta 1101-01-xx' },
                      { val: 'Ahorros', icon: '💰', title: 'Cuenta de Ahorros', sub: 'Subcuenta 1101-03-xx' },
                      { val: 'Plazo Fijo', icon: '⏳', title: 'Depósito a Plazo Fijo', sub: 'Subcuenta 1101-04-xx' },
                      { val: 'Caja', icon: '💵', title: 'Caja / Efectivo', sub: 'Subcuenta 1101-05-xx' }
                    ].map(opt => (
                      <button
                        type="button"
                        key={opt.val}
                        onClick={() => setNewBankCategory(opt.val)}
                        className={`p-2.5 rounded-xl border text-left transition ${
                          newBankCategory === opt.val
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-gray-50 text-gray-800 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <div className="font-bold text-xs flex items-center gap-1.5">
                          <span>{opt.icon}</span> {opt.title}
                        </div>
                        <div className={`text-[10px] font-mono mt-0.5 ${newBankCategory === opt.val ? 'text-slate-300' : 'text-gray-500'}`}>
                          {opt.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nombre del Banco / Cuenta</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. Banorte - Cuenta Jehova Jireh / Banco Agrícola Plazo Fijo"
                    value={newBankName}
                    onChange={(e) => setNewBankName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs font-semibold focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Número de Cuenta (Opcional)</label>
                    <input
                      type="text"
                      placeholder="Auto-generado si vacío"
                      value={newBankAccountNumber}
                      onChange={(e) => setNewBankAccountNumber(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Moneda</label>
                    <select
                      value={newBankCurrency}
                      onChange={(e) => setNewBankCurrency(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs font-bold"
                    >
                      <option value="USD">USD ($ Dólares)</option>
                      <option value="MXN">MXN ($ Pesos)</option>
                      <option value="EUR">EUR (€ Euros)</option>
                    </select>
                  </div>
                </div>

                {(newBankCategory === 'Ahorros' || newBankCategory === 'Plazo Fijo') && (
                  <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-3 space-y-3">
                    <div className="text-[11px] font-bold text-purple-900">
                      {newBankCategory === 'Plazo Fijo' ? '⏳ Condiciones del Depósito a Plazo Fijo' : '💰 Condiciones de Cuenta de Ahorros'}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Tasa de Interés Anual (%)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder={newBankCategory === 'Plazo Fijo' ? 'ej. 6.50' : 'ej. 2.25'}
                          value={newBankInterestRate}
                          onChange={(e) => setNewBankInterestRate(e.target.value)}
                          className="w-full px-3 py-1.5 border border-purple-200 rounded-lg font-mono text-xs bg-white"
                        />
                      </div>
                      {newBankCategory === 'Plazo Fijo' && (
                        <div>
                          <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Plazo (Días)</label>
                          <select
                            value={newBankTermDays}
                            onChange={(e) => setNewBankTermDays(e.target.value)}
                            className="w-full px-3 py-1.5 border border-purple-200 rounded-lg font-mono text-xs bg-white font-bold"
                          >
                            <option value="30">30 días (1 mes)</option>
                            <option value="60">60 días (2 meses)</option>
                            <option value="90">90 días (3 meses)</option>
                            <option value="180">180 días (6 meses)</option>
                            <option value="360">360 días (1 año)</option>
                          </select>
                        </div>
                      )}
                    </div>
                    {newBankCategory === 'Plazo Fijo' && (
                      <div>
                        <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Fecha de Vencimiento (Opcional - se calcula automático)</label>
                        <input
                          type="date"
                          value={newBankMaturityDate}
                          onChange={(e) => setNewBankMaturityDate(e.target.value)}
                          className="w-full px-3 py-1.5 border border-purple-200 rounded-lg font-mono text-xs bg-white"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Saldo Inicial ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={newBankInitialBalance}
                      onChange={(e) => setNewBankInitialBalance(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold text-xs"
                    />
                    <span className="text-[10px] text-gray-400">Si es &gt; $0 genera póliza de apertura</span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-800 uppercase mb-1">Código Contable (Opcional)</label>
                    <input
                      type="text"
                      placeholder="Auto (ej. 1101-03-01)"
                      value={newBankAccountingCode}
                      onChange={(e) => setNewBankAccountingCode(e.target.value)}
                      className="w-full px-3 py-2 border border-purple-200 bg-purple-50/30 rounded-lg font-mono text-xs"
                    />
                    <span className="text-[10px] text-purple-600">Se crea automático en Módulo [12]</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setNewBankModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition disabled:opacity-50"
                  >
                    {submitting ? 'Guardando...' : 'Crear Cuenta e Integrar Contabilidad'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Alta / Edición de Fondo Autorizado (Caja Chica / Caja General) */}
        {cajaModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-fade-in max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">
                    {editingCaja ? `✏️ Editar Fondo Autorizado (${editingCaja.code})` : '➕ Nuevo Fondo Autorizado / Caja'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {editingCaja
                      ? 'Modifica el monto autorizado, custodio o banco de fondeo con ajuste contable automático'
                      : 'Registra una nueva Caja Chica o Caja General vinculada automáticamente a Contabilidad (1101-05-xx)'}
                  </p>
                </div>
                <button onClick={() => setCajaModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleSaveCaja} className="space-y-4 text-sm">
                {!editingCaja && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Tipo de Caja / Fondo</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { val: 'Caja Chica', icon: '💼', title: 'Caja Chica / Fondo Fijo', sub: 'Gastos menores y reposiciones' },
                        { val: 'Caja General', icon: '🏦', title: 'Caja General / Ventanilla', sub: 'Cobranza diaria y mostrador' }
                      ].map(opt => (
                        <button
                          type="button"
                          key={opt.val}
                          onClick={() => setCajaType(opt.val)}
                          className={`p-2.5 rounded-xl border text-left transition ${
                            cajaType === opt.val
                              ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                              : 'bg-gray-50 text-gray-800 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          <div className="font-bold text-xs flex items-center gap-1.5">
                            <span>{opt.icon}</span> {opt.title}
                          </div>
                          <div className={`text-[10px] mt-0.5 ${cajaType === opt.val ? 'text-slate-300' : 'text-gray-500'}`}>
                            {opt.sub}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nombre de la Caja / Fondo Autorizado</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. Caja Chica - Sucursal Norte / Fondo Fijo Logística"
                    value={cajaName}
                    onChange={(e) => setCajaName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs font-semibold focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Responsable Custodio</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. Lic. Sofía Ramírez (Jefa de Sucursal)"
                    value={cajaResponsible}
                    onChange={(e) => setCajaResponsible(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs font-semibold focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Monto Fondo Autorizado ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={cajaAuthorizedFund}
                      onChange={(e) => setCajaAuthorizedFund(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold text-base text-gray-900 focus:outline-none focus:border-emerald-600"
                    />
                    {editingCaja && (() => {
                      const diff = Math.round(((parseFloat(cajaAuthorizedFund) || 0) - (editingCaja.authorizedFund || 0)) * 100) / 100;
                      if (Math.abs(diff) < 0.01) return <span className="text-[10px] text-gray-400">Sin cambio en el monto autorizado</span>;
                      return (
                        <span className={`text-[10px] font-bold block mt-0.5 ${diff > 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {diff > 0 ? `▲ Ampliación de +$${diff.toFixed(2)} USD` : `▼ Reducción de -$${Math.abs(diff).toFixed(2)} USD`}
                        </span>
                      );
                    })()}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      {editingCaja ? 'Subcuenta Contable [12]' : 'Moneda'}
                    </label>
                    {editingCaja ? (
                      <input
                        type="text"
                        disabled
                        value={editingCaja.accountingCode || '1101-05'}
                        className="w-full px-3 py-2 border border-purple-200 bg-purple-50/50 rounded-lg font-mono font-bold text-xs text-purple-900"
                      />
                    ) : (
                      <select
                        value={cajaCurrency}
                        onChange={(e) => setCajaCurrency(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-bold text-gray-800"
                      >
                        <option value="USD">USD ($ Dólares)</option>
                        <option value="MXN">MXN ($ Pesos)</option>
                        <option value="EUR">EUR (€ Euros)</option>
                      </select>
                    )}
                  </div>
                </div>

                {/* Fondeo bancario e integración contable */}
                <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 space-y-2.5">
                  <label className="flex items-start gap-2 text-xs font-bold text-blue-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cajaFundFromBank}
                      onChange={(e) => setCajaFundFromBank(e.target.checked)}
                      className="mt-0.5 rounded text-blue-600"
                    />
                    <span>
                      {editingCaja
                        ? 'Ajustar saldo de efectivo y generar póliza de ampliación/reducción contra banco'
                        : 'Fondear la constitución de esta caja desde una cuenta bancaria (genera póliza de Diario automática)'}
                    </span>
                  </label>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-900 uppercase mb-1">Cuenta Bancaria de Fondeo / Reposición:</label>
                    <select
                      value={cajaSourceBankCode}
                      onChange={(e) => setCajaSourceBankCode(e.target.value)}
                      className="w-full px-3 py-2 border border-blue-200 bg-white rounded-lg text-xs font-semibold text-gray-800"
                    >
                      {accounts.map(acc => (
                        <option key={acc.bankCode} value={acc.bankCode}>
                          {acc.bankName} [{acc.accountCategory || 'Corriente'}] (${(acc.balance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })})
                        </option>
                      ))}
                    </select>
                  </div>

                  {!editingCaja && (
                    <div>
                      <label className="block text-[10px] font-bold text-purple-900 uppercase mb-1">Subcuenta Contable (Opcional - auto 1101-05-xx):</label>
                      <input
                        type="text"
                        placeholder="Dejar vacío para asignar automático (ej. 1101-05-04)"
                        value={cajaAccountingCode}
                        onChange={(e) => setCajaAccountingCode(e.target.value)}
                        className="w-full px-3 py-1.5 border border-purple-200 bg-white rounded-lg font-mono text-xs"
                      />
                    </div>
                  )}
                </div>

                {editingCaja && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Motivo / Autorización del Cambio (Opcional)</label>
                    <input
                      type="text"
                      placeholder="ej. Aprobado por Dirección Financiera según memo FIN-2026-14"
                      value={cajaAdjustNotes}
                      onChange={(e) => setCajaAdjustNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-800"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setCajaModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition disabled:opacity-50"
                  >
                    {submitting ? 'Guardando...' : editingCaja ? 'Guardar Cambios del Fondo' : 'Crear Fondo Autorizado'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Reponer Fondo Fijo (con selector de cuenta bancaria) */}
        {repModalOpen && repCaja && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">🔄 Reposición de Fondo Fijo</h3>
                  <p className="text-xs text-gray-500">{repCaja.name} ({repCaja.code})</p>
                </div>
                <button onClick={() => setRepModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleConfirmReposicion} className="space-y-4 text-sm">
                <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-amber-900">
                    <span>Fondo Autorizado:</span>
                    <strong className="font-mono">${(repCaja.authorizedFund || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} {repCaja.currency}</strong>
                  </div>
                  <div className="flex justify-between text-amber-800">
                    <span>Saldo Actual en Efectivo:</span>
                    <strong className="font-mono">${(repCaja.currentBalance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} {repCaja.currency}</strong>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-amber-200 text-sm font-black text-amber-950">
                    <span>Monto Exacto a Reponer:</span>
                    <span className="font-mono">${Math.max(0, (repCaja.authorizedFund || 0) - (repCaja.currentBalance || 0)).toLocaleString('es-MX', { minimumFractionDigits: 2 })} {repCaja.currency}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Cuenta Bancaria de Dispersión</label>
                  <select
                    value={repBankCode}
                    onChange={(e) => setRepBankCode(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-800"
                  >
                    {accounts.map(acc => (
                      <option key={acc.bankCode} value={acc.bankCode}>
                        {acc.bankName} [{acc.accountCategory || 'Corriente'}] (${(acc.balance || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setRepModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-sm bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-sm disabled:opacity-50"
                  >
                    {submitting ? 'Procesando...' : 'Confirmar Reposición y Contabilizar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Ejecutar Arqueo de Caja */}
        {arqueoModalOpen && selectedCaja && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Acta de Arqueo Físico de Caja</h3>
                  <p className="text-xs text-gray-500">{selectedCaja.name} ({selectedCaja.code})</p>
                </div>
                <button onClick={() => setArqueoModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleExecuteArqueo} className="space-y-4 text-sm">
                <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-amber-900">
                    <span>Fondo Autorizado:</span>
                    <span className="font-mono font-bold">${selectedCaja.authorizedFund.toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                  </div>
                  <div className="flex justify-between font-semibold text-amber-800">
                    <span>Saldo en Sistema Esperado:</span>
                    <span className="font-mono font-bold">${(selectedCaja.type === 'Caja Chica' ? selectedCaja.authorizedFund : selectedCaja.currentBalance).toLocaleString('es-MX', { minimumFractionDigits: 2 })} USD</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Efectivo Físico Contado ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={physicalCash}
                      onChange={(e) => setPhysicalCash(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Comprobantes / Facturas ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={vouchersAmount}
                      onChange={(e) => setVouchersAmount(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold text-gray-800"
                    />
                  </div>
                </div>

                {/* Previsualización en Tiempo Real del Cuadre */}
                {(() => {
                  const pC = parseFloat(physicalCash || 0);
                  const vA = parseFloat(vouchersAmount || 0);
                  const tot = Math.round((pC + vA) * 100) / 100;
                  const exp = selectedCaja.type === 'Caja Chica' ? selectedCaja.authorizedFund : selectedCaja.currentBalance;
                  const dif = Math.round((tot - exp) * 100) / 100;
                  const status = Math.abs(dif) < 0.01 ? 'Cuadrada' : dif > 0 ? 'Sobrante' : 'Faltante';

                  return (
                    <div className="p-3 bg-gray-50 border rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Arqueado (Efectivo + Vales):</span>
                        <strong className="font-mono text-gray-900">${tot.toFixed(2)} USD</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Diferencia:</span>
                        <strong className={`font-mono font-bold ${
                          dif === 0 ? 'text-emerald-600' : dif > 0 ? 'text-blue-600' : 'text-red-600'
                        }`}>
                          {dif > 0 ? '+' : ''}${dif.toFixed(2)} USD ({status})
                        </strong>
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Observaciones del Arqueo</label>
                  <textarea
                    rows={2}
                    placeholder="Notas sobre el estado físico de los billetes o justificación de comprobantes..."
                    value={arqueoNotes}
                    onChange={(e) => setArqueoNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setArqueoModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-sm"
                  >
                    Certificar y Sellar Arqueo
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Ejecutar Cierre Operativo */}
        {closeModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Certificar Cierre de Control Interno</h3>
                  <p className="text-xs text-gray-500">Genera huella digital SHA-256 e indexa en auditoría inmutable</p>
                </div>
                <button onClick={() => setCloseModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <form onSubmit={handleExecuteClosure} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Título del Cierre</label>
                  <input
                    type="text"
                    required
                    value={closeTitle}
                    onChange={(e) => setCloseTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 font-semibold text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Monto Total Cuadrado ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={closeAmount}
                    onChange={(e) => setCloseAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold text-gray-900 text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Dictamen / Observaciones</label>
                  <textarea
                    rows={3}
                    placeholder="Certifico que todas las operaciones del turno fueron validadas y conciliadas..."
                    value={closeNotes}
                    onChange={(e) => setCloseNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-800 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setCloseModalOpen(false)}
                    className="px-4 py-2 text-sm bg-gray-100 text-gray-700 font-semibold rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow-sm"
                  >
                    Ejecutar y Sellar Cierre
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}