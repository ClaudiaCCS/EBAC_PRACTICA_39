
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from 'styled-components';

import axios from 'axios';

import SearchResults from '../components/SearchResults';
import libraryReducer from '../redux/slices/librarySlice';
import searchReducer from '../redux/slices/searchSlice';
import theme from '../theme';

// Simulamos Axios para evitar llamadas reales a Internet
jest.mock('axios');

// Datos ficticios de un álbum
const mockAlbum = {
    idAlbum: '12345',
    strAlbum: 'El Silencio',
    strArtist: 'Caifanes',
    strAlbumThumb: 'https://example.com/album.jpg',
    intYearReleased: '1992'
};

jest.mock('react-router-dom', () => ({
    useNavigate: jest.fn(() => jest.fn())
}));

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

// Función para renderizar SearchResults
const renderSearchResults = (preloadedState) => {

    const store = createTestStore(preloadedState);

    render(
        <Provider store={store}>
            <ThemeProvider theme={theme}>
                <SearchResults />
            </ThemeProvider>
        </Provider>
    );

    return store;
};

describe('Pruebas del componente SearchResults', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Se muestra el título Buscador de canciones', () => {

        renderSearchResults();

        expect(
            screen.getByText('Buscador de canciones')
        ).toBeInTheDocument();
    });

    test('Se muestra el campo de búsqueda', () => {

        renderSearchResults();

        expect(
            screen.getByLabelText('Nombre del artista:')
        ).toBeInTheDocument();
    });

    test('El usuario puede escribir el nombre de un artista', () => {

        renderSearchResults();

        const input = screen.getByLabelText('Nombre del artista:');

        fireEvent.change(input, {
            target: { value: 'Caifanes' }
        });

        expect(input).toHaveValue('Caifanes');
    });

    test('Se ejecuta la búsqueda al hacer clic en el botón', async () => {

        axios.get.mockResolvedValue({
            data: { album: [] }
        });

        renderSearchResults();

        const input = screen.getByLabelText('Nombre del artista:');
        const button = screen.getByRole('button', {
            name: 'Buscar artista'
        });

        fireEvent.change(input, {
            target: { value: 'Caifanes' }
        });

        fireEvent.click(button);

        await waitFor(() => {
            expect(axios.get).toHaveBeenCalledWith(
                'https://www.theaudiodb.com/api/v1/json/123/searchalbum.php?s=Caifanes'
            );
        });
    });

    test('Se ejecuta la búsqueda al presionar Enter', async () => {

        axios.get.mockResolvedValue({
            data: { album: [] }
        });

        renderSearchResults();

        const input = screen.getByLabelText('Nombre del artista:');

        fireEvent.change(input, {
            target: { value: 'Caifanes' }
        });

        fireEvent.keyDown(input, {
            key: 'Enter',
            code: 'Enter',
            charCode: 13
        });

        await waitFor(() => {
            expect(axios.get).toHaveBeenCalledTimes(1);
        });
    });

    test('Se muestran los álbumes encontrados', () => {

        renderSearchResults({
            library: [],
            search: {
                results: [mockAlbum],
                loading: false,
                error: null
            }
        });

        expect(
            screen.getByText('El Silencio')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Caifanes')
        ).toBeInTheDocument();

        expect(
            screen.getByText('1992')
        ).toBeInTheDocument();
    });

    test('Se agrega un álbum a la biblioteca al hacer clic', () => {

        const store = renderSearchResults({
            library: [],
            search: {
                results: [mockAlbum],
                loading: false,
                error: null
            }
        });

        const button = screen.getByRole('button', {
            name: 'Agregar El Silencio a mi biblioteca'
        });

        fireEvent.click(button);

        expect(store.getState().library).toContainEqual(mockAlbum);
    });

});
