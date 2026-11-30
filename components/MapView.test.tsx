import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MapView } from './MapView';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: any) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  Marker: ({ children }: any) => <div data-testid="marker">{children}</div>,
  Popup: ({ children }: any) => <div data-testid="popup">{children}</div>,
  Circle: () => <div data-testid="circle" />,
  useMap: () => ({
    setView: vi.fn(),
    getZoom: vi.fn(() => 13),
  }),
}));

describe('MapView', () => {
  it('tiene un botón de ubicación con nombre accesible "Usar mi ubicación actual"', () => {
    render(<MapView tasks={[]} userLocation={null} />);
    const locateButton = screen.getByRole('button', { name: 'Usar mi ubicación actual' });
    expect(locateButton).toBeTruthy();
  });

  it('muestra el texto de usar ubicación cuando selectingLocation es true', () => {
    render(<MapView tasks={[]} userLocation={null} selectingLocation={true} />);
    expect(screen.getByText('Usar mi ubicación')).toBeTruthy();
  });
});
