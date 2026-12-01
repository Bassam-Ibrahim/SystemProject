import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useItems } from '../../context/ItemsContext';
import ItemForm from '../../components/user/ItemForm';

export default function CreateItem() {
  const navigate = useNavigate();
  const { addItem } = useItems();
  const [error, setError] = useState('');

  const handleSubmit = async (values) => {
    setError('');

    try {
      const created = await addItem(values);
      navigate(`/items/${created.id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight text-[#0c3f4d]">Report an item</h1>
      <p className="mt-1 text-sm text-slate-600">
        Tell us whether you lost something or found something on campus.
      </p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <ItemForm
          mode="create"
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          submitLabel="Publish item"
        />
      </div>
    </div>
  );
}
