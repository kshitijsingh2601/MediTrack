import { createContext, useCallback, useContext, useState } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';

const ToastContext = createContext(null);
let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  const notify = useCallback((message, variant = 'success') => {
    const id = nextId++;
    setToasts((t) => [...t, { id, message, variant }]);
  }, []);

  const icon = { success: 'bi-check-circle-fill', danger: 'bi-exclamation-octagon-fill', warning: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <ToastContainer position="bottom-end" className="p-3 dz-toasts">
        {toasts.map((t) => (
          <Toast key={t.id} onClose={() => remove(t.id)} delay={3200} autohide className={`dz-toast dz-toast-${t.variant}`}>
            <Toast.Body className="d-flex align-items-start gap-2">
              <i className={`bi ${icon[t.variant] || icon.info} dz-toast-icon`} />
              <span className="flex-grow-1">{t.message}</span>
              <button type="button" className="btn-close btn-sm" aria-label="Close" onClick={() => remove(t.id)} />
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
