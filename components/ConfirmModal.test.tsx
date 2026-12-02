import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ConfirmModal } from './ConfirmModal';

describe('ConfirmModal', () => {
  const defaultProps = {
    isOpen: true,
    title: 'Eliminar tarea',
    message: '¿Estás seguro de que deseas eliminar esta tarea?',
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
  };

  it('no se muestra cuando isOpen es false', () => {
    const { container } = render(<ConfirmModal {...defaultProps} isOpen={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('muestra el título y el mensaje cuando está abierto', () => {
    render(<ConfirmModal {...defaultProps} />);
    expect(screen.getByText('Eliminar tarea')).toBeTruthy();
    expect(screen.getByText('¿Estás seguro de que deseas eliminar esta tarea?')).toBeTruthy();
  });

  it('tiene un botón de cerrar con nombre accesible "Cerrar"', () => {
    render(<ConfirmModal {...defaultProps} />);
    const closeButton = screen.getByRole('button', { name: 'Cerrar' });
    expect(closeButton).toBeTruthy();
    fireEvent.click(closeButton);
    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('llama a onCancel al pulsar Cancelar', () => {
    const onCancel = vi.fn();
    render(<ConfirmModal {...defaultProps} onCancel={onCancel} />);
    const cancelButton = screen.getByRole('button', { name: 'Cancelar' });
    fireEvent.click(cancelButton);
    expect(onCancel).toHaveBeenCalled();
  });

  it('llama a onConfirm al pulsar Eliminar', () => {
    const onConfirm = vi.fn();
    render(<ConfirmModal {...defaultProps} onConfirm={onConfirm} />);
    const confirmButton = screen.getByRole('button', { name: 'Eliminar' });
    fireEvent.click(confirmButton);
    expect(onConfirm).toHaveBeenCalled();
  });
});
