import React, { createContext, useState, useCallback } from 'react';

export const ModalContext = createContext();

export const ModalProvider = ({ children }) => {
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: 'alert', // 'alert' or 'confirm'
    message: '',
    resolvePromise: null,
  });

  const showAlert = useCallback((message) => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        type: 'alert',
        message,
        resolvePromise: resolve,
      });
    });
  }, []);

  const showConfirm = useCallback((message) => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        type: 'confirm',
        message,
        resolvePromise: resolve,
      });
    });
  }, []);

  const handleClose = (result) => {
    setModalState((prev) => {
      if (prev.resolvePromise) prev.resolvePromise(result);
      return { ...prev, isOpen: false, resolvePromise: null };
    });
  };

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {modalState.isOpen && (
        <div style={styles.overlay}>
          <div style={styles.modalBox}>
            <div style={styles.header}>
              <h3 style={styles.title}>Thông Báo</h3>
            </div>
            <div style={styles.body}>
              <p style={{ margin: 0 }}>{modalState.message}</p>
            </div>
            <div style={styles.footer}>
              {modalState.type === 'confirm' ? (
                <>
                  <button style={styles.btnCancel} onClick={() => handleClose(false)}>Hủy</button>
                  <button style={styles.btnConfirm} onClick={() => handleClose(true)}>Xác nhận</button>
                </>
              ) : (
                <button style={styles.btnConfirm} onClick={() => handleClose(true)}>Đóng</button>
              )}
            </div>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
  },
  modalBox: {
    background: '#fff',
    borderRadius: '12px',
    width: '400px',
    maxWidth: '90%',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
    overflow: 'hidden',
  },
  header: {
    padding: '15px 20px',
    borderBottom: '1px solid #eee',
    background: '#fcfcfc',
  },
  title: {
    margin: 0,
    fontSize: '18px',
    color: '#333',
    fontWeight: 'bold',
  },
  body: {
    padding: '25px 20px',
    fontSize: '16px',
    color: '#555',
    lineHeight: '1.5',
    textAlign: 'center',
  },
  footer: {
    padding: '15px 20px',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    borderTop: '1px solid #eee',
    background: '#fcfcfc',
  },
  btnConfirm: {
    background: 'var(--primary-green, #2e7d32)',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    minWidth: '90px',
  },
  btnCancel: {
    background: '#e0e0e0',
    color: '#333',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    minWidth: '90px',
  }
};
