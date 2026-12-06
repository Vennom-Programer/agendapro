import { createContext, useContext, useMemo, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { clientsApi, servicesApi, appointmentsApi } from "../lib/api";
import { dayLong } from "../lib/format";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [services, setServices] = useState([]);
  const [appts, setAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load all data
  const loadData = useCallback(async () => {
    if (!user) {
      setClients([]);
      setServices([]);
      setAppts([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const [clientsData, servicesData, appointmentsData] = await Promise.all([
        clientsApi.list(),
        servicesApi.list(),
        appointmentsApi.list(),
      ]);
      setClients(clientsData);
      setServices(servicesData);
      setAppts(appointmentsData);
    } catch (e) {
      console.error('Error loading data:', e);
      setError('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load data when user changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Helper functions
  const cl = useCallback((id) => clients.find((c) => c.id === id), [clients]);
  const sv = useCallback((id) => services.find((s) => s.id === id), [services]);

  const patch = useCallback(async (id, updates) => {
    try {
      const updated = await appointmentsApi.update(id, updates);
      setAppts((a) => a.map((x) => (x.id === id ? { ...x, ...updated } : x)));
      return updated;
    } catch (e) {
      console.error('Error updating appointment:', e);
      throw e;
    }
  }, []);

 const addAppt = useCallback(async (appointment) => {
    try {
        const payload = {
            client_id: appointment.clientId,
            service_id: appointment.serviceId,
            date: appointment.date,
            time: appointment.time,
        };

        console.log('PAYLOAD DO AGENDAMENTO:', payload);

        const created = await appointmentsApi.create(payload);

        setAppts((x) => [...x, created]);

        return created;
    } catch (e) {
        console.error('Error creating appointment:', e);
        throw e;
    }
}, []);

  const addClient = useCallback(async (client) => {
    try {
      const created = await clientsApi.create(client);
      setClients((x) => [...x, created]);
      return created;
    } catch (e) {
      console.error('Error creating client:', e);
      throw e;
    }
  }, []);

  const updateClient = useCallback(async (id, data) => {
    try {
      const updated = await clientsApi.update(id, data);
      setClients((x) => x.map((c) => (c.id === id ? updated : c)));
      return updated;
    } catch (e) {
      console.error('Error updating client:', e);
      throw e;
    }
  }, []);

  const deleteClient = useCallback(async (id) => {
    try {
      await clientsApi.delete(id);
      setClients((x) => x.filter((c) => c.id !== id));
    } catch (e) {
      console.error('Error deleting client:', e);
      throw e;
    }
  }, []);

  const addService = useCallback(async (service) => {
    try {
      const created = await servicesApi.create(service);
      setServices((x) => [...x, created]);
      return created;
    } catch (e) {
      console.error('Error creating service:', e);
      throw e;
    }
  }, []);

  const updateService = useCallback(async (id, data) => {
    try {
      const updated = await servicesApi.update(id, data);
      setServices((x) => x.map((s) => (s.id === id ? updated : s)));
      return updated;
    } catch (e) {
      console.error('Error updating service:', e);
      throw e;
    }
  }, []);

  const deleteService = useCallback(async (id) => {
    try {
      await servicesApi.delete(id);
      setServices((x) => x.filter((s) => s.id !== id));
    } catch (e) {
      console.error('Error deleting service:', e);
      throw e;
    }
  }, []);

  const message = useCallback((a) => {
    const client = cl(a.clientId);
    const service = sv(a.serviceId);
    if (!client || !service) return '';
    return `Olá, ${client.name.split(" ")[0]}! Seu atendimento (${service.name}) está marcado para ${dayLong(a.date)} às ${a.time}.`;
  }, [cl, sv]);

  const sorted = useMemo(
    () => [...appts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    [appts]
  );

  return (
    <Ctx.Provider
      value={{
        clients,
        setClients,
        services,
        setServices,
        sorted,
        cl,
        sv,
        patch,
        addAppt,
        message,
        loading,
        error,
        addClient,
        updateClient,
        deleteClient,
        addService,
        updateService,
        deleteService,
        refresh: loadData,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
