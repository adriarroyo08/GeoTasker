import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { beforeEach } from 'vitest';
import { TaskCard } from './TaskCard';
import { Task } from '../types';
import * as geo from '../utils/geo';

describe('TaskCard', () => {
  const baseTask: Task = {
    id: '1',
    title: 'Test Task',
    description: 'This is a test description',
    isCompleted: false,
    radius: 200,
    createdAt: Date.now(),
  };

  const mockOnToggle = vi.fn();
  const mockOnDeleteClick = vi.fn();
  const mockOnEdit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders task details correctly without location', () => {
    render(<TaskCard task={baseTask} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />);

    expect(screen.getByText('Test Task')).toBeTruthy();
    expect(screen.getByText('This is a test description')).toBeTruthy();
    // It should not render any location indicator
    expect(screen.queryByText(/Ubicación fijada/)).toBeNull();
  });

  it('renders task location when provided', () => {
    const taskWithLocation: Task = {
      ...baseTask,
      location: { lat: 40.4168, lng: -3.7038, address: 'Puerta del Sol' }
    };
    render(<TaskCard task={taskWithLocation} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />);

    expect(screen.getByText('Puerta del Sol')).toBeTruthy();
    // Since user location is not passed, it should render radius
    expect(screen.getByText('(Radio: 200m)')).toBeTruthy();
  });

  it('calculates and shows distance when user location is provided', () => {
    const taskWithLocation: Task = {
      ...baseTask,
      location: { lat: 40.4168, lng: -3.7038, address: 'Puerta del Sol' }
    };
    // Let's provide a user location exactly identical to the task location so distance is 0m
    render(<TaskCard task={taskWithLocation} userLat={40.4168} userLng={-3.7038} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />);

    expect(screen.getByText('(a 0m)')).toBeTruthy();
    expect(screen.queryByText('(Radio: 200m)')).toBeNull();
  });

  it('calls onToggle when circle button is clicked', () => {
    // We can find the button by its enclosing elements, but let's query the role since it's a button
    const { container } = render(<TaskCard task={baseTask} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />);
    const buttons = container.querySelectorAll('button');
    // First button is toggle
    fireEvent.click(buttons[0]);
    expect(mockOnToggle).toHaveBeenCalledWith('1');
  });

  it('calls onEdit when edit button is clicked', () => {
    render(<TaskCard task={baseTask} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />);
    const editButton = screen.getByLabelText('Editar tarea');
    fireEvent.click(editButton);
    expect(mockOnEdit).toHaveBeenCalledWith(baseTask);
  });

  it('calls onDeleteClick when delete button is clicked', () => {
    render(<TaskCard task={baseTask} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />);
    const deleteButton = screen.getByLabelText('Eliminar tarea');
    fireEvent.click(deleteButton);

    expect(mockOnDeleteClick).toHaveBeenCalledWith('1');
  });

  it('renders completed task with line-through styling and without opacity-60 to preserve contrast', () => {
    const completedTask: Task = { ...baseTask, isCompleted: true };
    const { container } = render(
      <TaskCard task={completedTask} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );
    const cardRoot = container.firstElementChild;
    expect(cardRoot?.className).not.toContain('opacity-60');
    const title = container.querySelector('h3');
    expect(title?.className).toContain('line-through');
    expect(title?.className).toContain('text-gray-600');
    expect(title?.className).toContain('dark:text-gray-300');
    const desc = container.querySelector('p');
    expect(desc?.className).toContain('text-gray-600');
    expect(desc?.className).toContain('dark:text-gray-300');
  });

  it('renders pending task location chips without opacity-75 to maintain contrast', () => {
    const taskWithLocation: Task = {
      ...baseTask,
      location: { lat: 40.4168, lng: -3.7038, address: 'Puerta del Sol' }
    };
    const { container } = render(
      <TaskCard task={taskWithLocation} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );
    const opacity75Elements = container.querySelectorAll('.opacity-75');
    expect(opacity75Elements.length).toBe(0);
  });

  it('renders the pending task distance with the location chip contrast in both themes', () => {
    const taskWithLocation: Task = {
      ...baseTask,
      location: { lat: 40.4168, lng: -3.7038, address: 'Puerta del Sol' },
    };
    render(
      <TaskCard task={taskWithLocation} userLat={40.4168} userLng={-3.7038} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );

    const distance = screen.getByText('(a 0m)');
    expect(distance.classList.contains('opacity-75')).toBe(false);
    expect(Array.from(distance.parentElement?.classList ?? [])).toEqual(expect.arrayContaining([
      'text-blue-700', 'bg-blue-50', 'dark:text-blue-300', 'dark:bg-blue-900/30',
    ]));
  });

  it('provides accessible names for completion toggle button in both states', () => {
    const { rerender } = render(
      <TaskCard task={baseTask} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );
    expect(screen.getByRole('button', { name: 'Marcar como completada' })).toBeTruthy();

    rerender(
      <TaskCard task={{ ...baseTask, isCompleted: true }} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );
    expect(screen.getByRole('button', { name: 'Marcar como pendiente' })).toBeTruthy();
  });

  it('renders due date badge when dueDate is provided', () => {
    const taskWithDate: Task = { ...baseTask, dueDate: '2026-12-31T00:00:00.000Z' };
    render(<TaskCard task={taskWithDate} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />);
    // Should render a date string (format depends on locale, but some date text should appear)
    // The calendar badge container exists
    const { container } = render(
      <TaskCard task={taskWithDate} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );
    // Find the element containing a date-formatted text — it exists when dueDate is set
    const spans = container.querySelectorAll('span');
    const dateSpan = Array.from(spans).find(s => s.textContent && /\d{4}|\d{1,2}\/\d{1,2}/.test(s.textContent));
    expect(dateSpan).toBeTruthy();
  });

  it('does not render description when description is empty', () => {
    const taskNoDesc: Task = { ...baseTask, description: '' };
    const { container } = render(
      <TaskCard task={taskNoDesc} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );
    const paragraphs = container.querySelectorAll('p');
    expect(paragraphs.length).toBe(0);
  });

  it('is memoized and does not re-render if props are the same', async () => {
    const calculateDistanceSpy = vi.spyOn(geo, 'calculateDistance');

    const taskWithLocation: Task = {
      ...baseTask,
      location: { lat: 40.4168, lng: -3.7038, address: 'Puerta del Sol' }
    };

    const { rerender } = render(
      <TaskCard task={taskWithLocation} userLat={40.4168} userLng={-3.7038} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );

    const initialCallCount = calculateDistanceSpy.mock.calls.length;

    rerender(
      <TaskCard task={taskWithLocation} userLat={40.4168} userLng={-3.7038} onToggle={mockOnToggle} onDeleteClick={mockOnDeleteClick} onEdit={mockOnEdit} />
    );

    expect(calculateDistanceSpy.mock.calls.length).toBe(initialCallCount);
  });
});
