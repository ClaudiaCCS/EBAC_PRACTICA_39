
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import axios from 'axios';

import App from './App';
import libraryReducer from './redux/slices/librarySlice';
import searchReducer from './redux/slices/searchSlice';

// Simulamos Axios para no realizar peticiones reales
jest.mock('axios');

// Simulamos React Router para evitar el problema
// de compatibilidad con Jest y React Router 7
jest.mock('react-router-dom', () => {
    const React = require('react');

    return {
        Routes: ({ children }) => {
            const routes = React.Children.toArray(children);

            const homeRoute = routes.find(
                route => route.props.path === '/'
            );

            return homeRoute ? homeRoute.props.element : null;
        },

        Route: () => null,

        useNavigate: jest.fn(() => jest.fn())
    };
});

// Datos ficticios de un álbum
const mockAlbum = {
    idAlbum: '12345',
    strAlbum: 'El Silencio',
    strArtist: 'Caifanes',
    strAlbumThumb: 'https://example.com/album.jpg',
    intYearReleased: '1992'
};

// Creamos un store independiente
const createTestStore = () => {
    return configureStore({
        reducer: {
            library: libraryReducer,
            search: searchReducer
        }
    });
};

// Función para renderizar App
const renderApp = () => {

    const store = createTestStore();

    render(
        <Provider store={store}>
            <App />
        </Provider>
    );

    return store;
};

describe('Pruebas de integración de App', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('La aplicación renderiza sus componentes principales', () => {

        renderApp();

        // Header
        expect(
            screen.getByAltText('Logo de SoundGloss')
        ).toBeInTheDocument();

        // SearchResults
        expect(
            screen.getByText('Buscador de canciones')
        ).toBeInTheDocument();

        // Library
        expect(
            screen.getByText('Tu biblioteca')
        ).toBeInTheDocument();
    });

    test('El usuario puede buscar álbumes y ver los resultados', async () => {

        axios.get.mockResolvedValue({
            data: {
                album: [mockAlbum]
            }
        });

        renderApp();

        const input = screen.getByLabelText('Nombre del artista:');

        const button = screen.getByRole('button', {
            name: 'Buscar artista'
        });

        fireEvent.change(input, {
            target: { value: 'Caifanes' }
        });

        fireEvent.click(button);

        expect(
            await screen.findByText('El Silencio')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Caifanes')
        ).toBeInTheDocument();
    });

    test('El usuario puede agregar un álbum a su biblioteca', async () => {

        axios.get.mockResolvedValue({
            data: {
                album: [mockAlbum]
            }
        });

        renderApp();

        const input = screen.getByLabelText('Nombre del artista:');

        const searchButton = screen.getByRole('button', {
            name: 'Buscar artista'
        });

        // Buscamos un artista
        fireEvent.change(input, {
            target: { value: 'Caifanes' }
        });

        fireEvent.click(searchButton);

        // Esperamos a que aparezca el álbum
        const album = await screen.findByText('El Silencio');

        expect(album).toBeInTheDocument();

        // Agregamos el álbum a la biblioteca
        const addButton = screen.getByRole('button', {
            name: 'Agregar El Silencio a mi biblioteca'
        });

        fireEvent.click(addButton);

        // Comprobamos que aparezca en la biblioteca
        await waitFor(() => {
            expect(
                screen.getByRole('button', {
                    name: 'Eliminar El Silencio de mi biblioteca'
                })
            ).toBeInTheDocument();
        });
    });

});
