
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from 'styled-components';

import Library from '../components/Library';
import libraryReducer from '../redux/slices/librarySlice';
import searchReducer from '../redux/slices/searchSlice';
import theme from '../theme';

// Datos ficticios de un álbum
const mockAlbum = {
    idAlbum: '12345',
    strAlbum: 'El Silencio',
    strArtist: 'Caifanes',
    strAlbumThumb: 'https://example.com/album.jpg',
    intYearReleased: '1992'
};

// Creamos un store independiente para las pruebas
const createTestStore = (preloadedState) => {
    return configureStore({
        reducer: {
            library: libraryReducer,
            search: searchReducer
        },
        preloadedState
    });
};

// Función para renderizar Library
const renderLibrary = (library = []) => {

    const store = createTestStore({
        library,
        search: {
            results: [],
            loading: false,
            error: null
        }
    });

    render(
        <Provider store={store}>
            <ThemeProvider theme={theme}>
                <Library />
            </ThemeProvider>
        </Provider>
    );

    return store;
};

describe('Pruebas del componente Library', () => {

    test('Se muestra el título Tu biblioteca', () => {

        renderLibrary();

        expect(
            screen.getByText('Tu biblioteca')
        ).toBeInTheDocument();
    });

    test('Se muestran los álbumes guardados', () => {

        renderLibrary([mockAlbum]);

        expect(
            screen.getByText('El Silencio')
        ).toBeInTheDocument();
    });

    test('Se muestra el artista y año del álbum', () => {

        renderLibrary([mockAlbum]);

        expect(
            screen.getByText('Caifanes')
        ).toBeInTheDocument();

        expect(
            screen.getByText('1992')
        ).toBeInTheDocument();
    });

    test('Se elimina un álbum de la biblioteca', () => {

        const store = renderLibrary([mockAlbum]);

        const button = screen.getByRole('button', {
            name: 'Eliminar El Silencio de mi biblioteca'
        });

        fireEvent.click(button);

        expect(store.getState().library).toHaveLength(0);
    });

    test('Se muestra el mensaje cuando la biblioteca está vacía', () => {

        renderLibrary();

        expect(
            screen.getByText(
                'Tu biblioteca está vacía. ¡Agrega tus álbumes favoritos!'
            )
        ).toBeInTheDocument();
    });

});
