import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useLocation } from 'react-router-dom';

import {
  createItemRequest,
  deleteItemRequest,
  fetchItems,
  fetchReviews,
  submitClaims,
  updateItemRequest,
} from '../api/itemsApi';

const ItemsContext = createContext(null);

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

const canUseItems = () => {
  const user = getCurrentUser();

  return Boolean(
    localStorage.getItem('token') &&
    user &&
    (
      user.accountType === 'student' ||
      user.accountType === 'staff'
    )
  );
};

export function ItemsProvider({ children }) {
  const { pathname } = useLocation();

  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let cancelled = false;

    if (!canUseItems()) {
      setItems([]);
      setReviews([]);
      setSelectedIds([]);
      setLoadError('');
      setLoading(false);

      return undefined;
    }

    const load = async () => {
      setLoading(true);

      try {
        const list = await fetchItems();

        if (!cancelled) {
          setItems(list);
          setLoadError('');
        }

        if (pathname === '/reviews') {
          const reviewList = await fetchReviews();

          if (!cancelled) {
            setReviews(reviewList);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const getItem = useCallback(
    (id) => items.find((item) => item.id === id),
    [items]
  );

  const addItem = useCallback(async (data) => {
    const created = await createItemRequest(data);

    setItems((previous) => [
      created,
      ...previous,
    ]);

    return created;
  }, []);

  const updateItem = useCallback(async (id, data) => {
    const updated = await updateItemRequest(id, data);

    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? updated : item
      )
    );

    return updated;
  }, []);

  const deleteItem = useCallback(async (id) => {
    await deleteItemRequest(id);

    setItems((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setSelectedIds((previous) =>
      previous.filter((selectedId) => selectedId !== id)
    );
  }, []);

  const toggleSelected = useCallback((id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((selectedId) => selectedId !== id)
        : [...previous, id]
    );
  }, []);

  const removeSelected = useCallback((id) => {
    setSelectedIds((previous) =>
      previous.filter((selectedId) => selectedId !== id)
    );
  }, []);

  const clearSelected = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const submitClaim = useCallback(
    async (note, evidenceImage) => {
      const result = await submitClaims(
        selectedIds,
        note,
        evidenceImage
      );

      setSelectedIds([]);

      return result;
    },
    [selectedIds]
  );

  const isOwner = useCallback((item) => {
    const user = getCurrentUser();

    return Boolean(
      user &&
      item?.owner &&
      item.owner.id === user.id
    );
  }, []);

  const value = useMemo(
    () => ({
      items,
      reviews,
      selectedIds,
      loading,
      loadError,
      getItem,
      addItem,
      updateItem,
      deleteItem,
      toggleSelected,
      removeSelected,
      clearSelected,
      submitClaim,
      isOwner,
    }),
    [
      items,
      reviews,
      selectedIds,
      loading,
      loadError,
      getItem,
      addItem,
      updateItem,
      deleteItem,
      toggleSelected,
      removeSelected,
      clearSelected,
      submitClaim,
      isOwner,
    ]
  );

  return (
    <ItemsContext.Provider value={value}>
      {children}
    </ItemsContext.Provider>
  );
}

export function useItems() {
  const context = useContext(ItemsContext);

  if (!context) {
    throw new Error(
      'useItems must be used inside ItemsProvider'
    );
  }

  return context;
}