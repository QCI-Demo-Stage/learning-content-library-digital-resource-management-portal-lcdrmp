import { AppLayout } from './components/layout';
import { HomePage } from './pages/HomePage';
import { ThemeProvider } from './theme';

function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <AppLayout currentPath="#dashboard">
        <HomePage />
      </AppLayout>
    </ThemeProvider>
  );
}

export default App;
