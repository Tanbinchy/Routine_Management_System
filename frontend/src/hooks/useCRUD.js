import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

/**
 * Generic CRUD hook
 * Usage: const { data, loading, create, update, remove, refetch } = useCRUD('/teachers')
 */
const useCRUD = (endpoint) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const { data: res } = await api.get(endpoint, { params });
      setData(res.data || []);
      setError(null);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to fetch data';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const create = async (payload) => {
    const { data: res } = await api.post(endpoint, payload);
    setData((prev) => [res.data, ...prev]);
    toast.success('Created successfully!');
    return res.data;
  };

  const update = async (id, payload) => {
    const { data: res } = await api.put(`${endpoint}/${id}`, payload);
    setData((prev) => prev.map((item) => (item._id === id ? res.data : item)));
    toast.success('Updated successfully!');
    return res.data;
  };

  const remove = async (id) => {
    await api.delete(`${endpoint}/${id}`);
    setData((prev) => prev.filter((item) => item._id !== id));
    toast.success('Deleted successfully!');
  };

  const getById = async (id) => {
    const { data: res } = await api.get(`${endpoint}/${id}`);
    return res.data;
  };

  return { data, loading, error, create, update, remove, getById, refetch: fetchAll };
};

export default useCRUD;
