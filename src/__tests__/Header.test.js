
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { ThemeProvider } from 'styled-components';
import theme from '../theme';

import Header from '../components/Header';

// Función para renderizar Header con su tema
const renderHeader = () => {
    return render(
        <ThemeProvider theme={theme}>
            <Header />
        </ThemeProvider>
    );
};

describe('Pruebas del componente Header', () => {

    test('El título SoundGloss se muestra correctamente', () => {
        const { container } = renderHeader();

        expect(container).toHaveTextContent(/^SoundGloss$/);
    });

    test('Se muestra el logotipo de SoundGloss', () => {
        renderHeader();

        expect(
            screen.getByAltText('Logo de SoundGloss')
        ).toBeInTheDocument();
    });

    test('Se muestra el icono de perfil', () => {
        renderHeader();

        expect(
            screen.getByAltText('Icono de perfil')
        ).toBeInTheDocument();
    });

    test('El encabezado contiene únicamente las dos imágenes previstas', () => {
        const { container } = renderHeader();

        expect(container.querySelectorAll('img')).toHaveLength(2);
    });

});
