import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Central de alertas', () => {
  it('renderiza os indicadores e a lista inicial', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Central de alertas' })).toBeInTheDocument();
    expect(screen.getByText('Alertas operacionais')).toBeInTheDocument();
    expect(screen.getByText(/Risco de atraso no pedido PED-2048/)).toBeInTheDocument();
  });

  it('abre um alerta e permite assumir o tratamento e resolvê-lo', () => {
    render(<App />);
    fireEvent.click(screen.getByText(/Risco de atraso no pedido PED-2048/));
    expect(screen.getByText('DETALHES DO ALERTA')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Assumir tratamento/ }));
    expect(screen.getByRole('button', { name: /Marcar como resolvido/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Marcar como resolvido/ }));
    expect(screen.getByText('Este alerta foi resolvido.')).toBeInTheDocument();
  });

  it('marca todos os alertas como lidos', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Marcar todos como lidos/ }));
    fireEvent.click(screen.getByRole('button', { name: /Não lidos/ }));
    expect(screen.getByText('Nenhum alerta encontrado')).toBeInTheDocument();
  });

  it('aplica busca textual e permite limpar a busca', () => {
    render(<App />);
    const search = screen.getByRole('textbox', { name: 'Buscar alertas' });
    fireEvent.change(search, { target: { value: 'PED-2048' } });
    expect(screen.getByText(/Risco de atraso no pedido PED-2048/)).toBeInTheDocument();
    expect(screen.queryByText(/Sobrecarga na Linha de Extrusão 01/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Limpar busca' }));
    expect(screen.getByText(/Sobrecarga na Linha de Extrusão 01/)).toBeInTheDocument();
  });

  it('combina filtros de criticidade e departamento', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Filtros/ }));
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: 'Crítico' } });
    fireEvent.change(selects[1], { target: { value: 'Estoque' } });
    expect(screen.getByText(/Estoque crítico de cobre eletrolítico/)).toBeInTheDocument();
    expect(screen.queryByText(/Risco de atraso no pedido PED-2048/)).not.toBeInTheDocument();
  });
});
