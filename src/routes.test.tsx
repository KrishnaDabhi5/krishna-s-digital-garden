import { it, expect, describe } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from './App';

const Where = () => <output data-testid="where">{useLocation().pathname}</output>;
const at = (path: string) =>
  render(<HelmetProvider><MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /><Where /></MemoryRouter></HelmetProvider>);
const h1 = () => screen.getByRole('heading', { level: 1 });

describe('routes', () => {
  it.each([
    ['/', 'Your team does work a machine should do.'],
    ['/services', 'AI that does the busywork, built around your business.'],
    ['/work', 'Work'], ['/lab', 'Lab'], ['/writing', 'Writing'], ['/about', 'About'], ['/contact', 'Contact'],
    ['/work/traffic-sign-detection', 'Traffic-sign detection with YOLOv8'],
    ['/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines', 'ETL Pipeline Best Practices: Lessons From Building Real Pipelines'],
  ])('%s shows its page', (path, name) => { at(path); expect(h1()).toHaveTextContent(name); });
  it.each(['/nope', '/work/ai-trip-planner', '/work/not-a-project', '/writing/not-a-post'])('%s is a hallucination', (path) => {
    at(path); expect(h1()).toHaveTextContent('Hallucination detected.');
  });
  it('redirects /projects to /work', () => {
    at('/projects'); expect(screen.getByTestId('where')).toHaveTextContent('/work');
  });
  it('sends an encoded old post id to its new slug', () => {
    at('/posts/' + encodeURIComponent('ETL Pipeline Best Practices: Lessons From Building Real Pipelines'));
    expect(screen.getByTestId('where')).toHaveTextContent('/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines');
  });
  it('marks the current section in the nav', () => {
    at('/work');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/services', '/work', '/lab', '/writing', '/about']);
  });
  it('closes the mobile menu when you pick the page you are on', async () => {
    at('/');
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Home' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('opens and closes the mobile menu from the keyboard', async () => {
    at('/');
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('has a skip link and a footer without a phone number', () => {
    at('/');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/krishna-dabhi-b35259251/');
    expect(footer.textContent).not.toMatch(/\+91|\b\d{5}\s?\d{5}\b/);
  });
});
