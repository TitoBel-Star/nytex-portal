import { createContext, useContext, useState, useEffect, useRef } from 'react';

const AuthContext = createContext();

const ALL_MODULES = [
  'Ventas', 'CRM', 'Inventario', 'Compras', 'Rop', 'Produccion',
  'Contabilidad', 'CxC', 'CxP', 'Tesoreria', 'ActivosFijos', 'Administracion',
  'Logistica', 'RRHH', 'Nomina', 'ProcessSuite', 'ProcessMining',
  'BusinessPartners', 'BIyReportes', 'Configuracion', 'WMS',
  'Dashboards', 'BI', 'BigData', 'MineriaDatos', 'IA',
  'Predictivos', 'Planeacion'
];

const getDefaultUser = (role = 'Partner', customEmail = null, customPhase = null) => {
  let email = customEmail || 'partner@nytex.com';
  let name = 'Distribuidor Partner';
  let subscriptions = ALL_MODULES;

  if (role === 'Admin') {
    email = customEmail || 'admin@nytex.com';
    name = 'Super Admin (Control Total)';
    subscriptions = ALL_MODULES;
  } else if (role === 'Client') {
    email = customEmail || 'cliente@empresa.com';
    name = 'Cliente Final (Empresa)';
    const phaseVal = customPhase || parseInt(localStorage.getItem('nytex_active_phase'), 10) || 1;
    const p1 = ['Ventas', 'Inventario', 'Compras', 'Contabilidad', 'CxC', 'CxP'];
    const p2 = [...p1, 'CRM', 'Rop', 'Produccion', 'BusinessPartners', 'Logistica', 'Tesoreria', 'ActivosFijos', 'Administracion', 'RRHH', 'Nomina', 'WMS'];
    const p3 = [...p2, 'ProcessSuite', 'ProcessMining', 'Dashboards', 'BI', 'Planeacion'];
    if (phaseVal === 1) subscriptions = p1;
    else if (phaseVal === 2) subscriptions = p2;
    else if (phaseVal === 3) subscriptions = p3;
    else subscriptions = ALL_MODULES;
  }

  return {
    email,
    name,
    role,
    subscriptions,
    customQuoteAmount: null
  };
};

export function AuthProvider({ children }) {
  const authReqIdRef = useRef(0);

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('nytex_authenticated') === 'true';
  });

  const [baseRole, setBaseRole] = useState(() => {
    const isAuth = localStorage.getItem('nytex_authenticated') === 'true';
    if (!isAuth) return null;
    const savedBase = localStorage.getItem('nytex_base_role');
    if (savedBase) return savedBase;
    const savedRole = localStorage.getItem('nytex_role') || 'Partner';
    if (savedRole === 'Admin' || savedRole === 'Partner') {
      localStorage.setItem('nytex_base_role', savedRole);
    }
    return savedRole;
  });

  const [user, setUser] = useState(() => {
    const isAuth = localStorage.getItem('nytex_authenticated') === 'true';
    if (!isAuth) return null;
    const savedRole = localStorage.getItem('nytex_role') || 'Partner';
    const savedEmail = localStorage.getItem('nytex_email') || 'partner@nytex.com';
    const savedPhase = parseInt(localStorage.getItem('nytex_active_phase'), 10) || 1;
    return getDefaultUser(savedRole, savedEmail, savedPhase);
  });

  const [loading, setLoading] = useState(false);

  const fetchUser = (email = localStorage.getItem('nytex_email')) => {
    const isAuth = localStorage.getItem('nytex_authenticated') === 'true';
    if (!isAuth || !email) {
      setUser(null);
      setBaseRole(null);
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }

    const reqId = ++authReqIdRef.current;
    const savedRole = localStorage.getItem('nytex_role') || (email.includes('admin') ? 'Admin' : email.includes('cliente') ? 'Client' : 'Partner');
    const savedPhase = parseInt(localStorage.getItem('nytex_active_phase'), 10) || 1;

    fetch(`/api/auth/me?email=${encodeURIComponent(email)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Not found');
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Not JSON');
        }
        return res.json();
      })
      .then(data => {
        if (reqId !== authReqIdRef.current) return;
        if (data && data.email) {
          setUser(data);
          localStorage.setItem('nytex_email', data.email);
          if (data.role) localStorage.setItem('nytex_role', data.role);
          if (!localStorage.getItem('nytex_base_role') && data.role) {
            localStorage.setItem('nytex_base_role', data.role);
            setBaseRole(data.role);
          }
          setIsAuthenticated(true);
        } else {
          setUser(getDefaultUser(savedRole, email, savedPhase));
          setIsAuthenticated(true);
        }
        setLoading(false);
      })
      .catch(err => {
        if (reqId !== authReqIdRef.current) return;
        console.warn('Backend unavailable, using fallback auth user:', err);
        setUser(getDefaultUser(savedRole, email, savedPhase));
        setIsAuthenticated(true);
        setLoading(false);
      });
  };

  const login = async (role = 'Partner', customEmail = null, customPassword = null, customPhase = null, options = {}) => {
    const { isSimulation = false } = options || {};
    const reqId = ++authReqIdRef.current;

    let email = customEmail;
    if (!email || email.trim() === '') {
      if (role === 'Admin') email = 'admin@nytex.com';
      else if (role === 'Client') email = 'cliente@empresa.com';
      else email = 'partner@nytex.com';
    }

    const phaseNumber = customPhase ? parseInt(customPhase, 10) : (parseInt(localStorage.getItem('nytex_active_phase'), 10) || 1);
    if (role === 'Client') {
      localStorage.setItem('nytex_active_phase', phaseNumber.toString());
      localStorage.setItem('nytex_contracted_phase', phaseNumber.toString());
    }

    const fallbackUser = getDefaultUser(role, email, phaseNumber);
    localStorage.setItem('nytex_authenticated', 'true');
    localStorage.setItem('nytex_email', email);
    localStorage.setItem('nytex_role', role);

    if (!isSimulation) {
      localStorage.setItem('nytex_base_role', role);
      localStorage.setItem('nytex_base_email', email);
      setBaseRole(role);
    }

    setIsAuthenticated(true);
    setUser(fallbackUser);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role, phaseId: phaseNumber, password: customPassword })
      });

      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const data = await response.json();
        if (reqId !== authReqIdRef.current) return data;
        setUser(data);
        localStorage.setItem('nytex_email', data.email);
        localStorage.setItem('nytex_role', data.role || role);
        return data;
      }
    } catch (error) {
      console.warn('Backend login endpoint offline, usando sesión local fallback:', error);
    }

    return fallbackUser;
  };

  const switchRole = async (targetRole, phaseNum = null) => {
    const currentBaseRole = baseRole || localStorage.getItem('nytex_base_role') || localStorage.getItem('nytex_role');
    if (currentBaseRole !== 'Admin' && currentBaseRole !== 'Partner') {
      return null;
    }

    if (!localStorage.getItem('nytex_base_role')) {
      localStorage.setItem('nytex_base_role', currentBaseRole);
    }
    if (!localStorage.getItem('nytex_base_email')) {
      const fallbackBaseEmail =
        user?.email && user.role === currentBaseRole
          ? user.email
          : currentBaseRole === 'Admin'
          ? 'admin@nytex.com'
          : 'partner@nytex.com';
      localStorage.setItem('nytex_base_email', fallbackBaseEmail);
    }
    if (baseRole !== currentBaseRole) {
      setBaseRole(currentBaseRole);
    }

    const targetEmail =
      targetRole === currentBaseRole
        ? localStorage.getItem('nytex_base_email') || null
        : null;

    return login(targetRole, targetEmail, null, phaseNum, { isSimulation: true });
  };

  const logout = () => {
    authReqIdRef.current += 1;
    localStorage.removeItem('nytex_authenticated');
    localStorage.removeItem('nytex_role');
    localStorage.removeItem('nytex_email');
    localStorage.removeItem('nytex_base_role');
    localStorage.removeItem('nytex_base_email');
    setUser(null);
    setBaseRole(null);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (localStorage.getItem('nytex_authenticated') === 'true') {
      fetchUser();
    }
  }, []);

  const replaceSubscriptions = (modulesArray) => {
    setUser(prev => ({
      ...(prev || getDefaultUser('Partner')),
      subscriptions: modulesArray
    }));
  };

  const effectiveBaseRole = baseRole || localStorage.getItem('nytex_base_role') || user?.role || null;
  const canSimulateRoles = effectiveBaseRole === 'Admin' || effectiveBaseRole === 'Partner';
  const isSimulatingRole = canSimulateRoles && Boolean(user?.role) && user.role !== effectiveBaseRole;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        baseRole: effectiveBaseRole,
        canSimulateRoles,
        isSimulatingRole,
        replaceSubscriptions,
        login,
        switchRole,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
