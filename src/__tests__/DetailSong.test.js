
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

import axios from 'axios';

import { ThemeProvider } from 'styled-components';
import { useNavigate, useParams } from 'react-router-dom';

import DetailSong from '../components/DetailSong';
import theme from '../theme';

jest.mock('axios');

// Simulamos React Router para evitar el problema de compatibilidad
jest.mock('react-router-dom', () => ({
    useParams: jest.fn(),
    useNavigate: jest.fn()
}));

const mockNavigate = jest.fn();

// Datos ficticios de un álbum
const mockAlbum = {
    idAlbum: '12345',
    strAlbum: 'El Silencio',
    strArtist: 'Caifanes',
    strAlbumThumb: 'https://example.com/album.jpg',
    intYearReleased: '1992',
    strGenre: 'Rock',
    strStyle: 'Rock alternativo',
    strDescription: 'Álbum de estudio de Caifanes.'
};

// Función para renderizar DetailSong
const renderDetailSong = () => {
    return render(
        <ThemeProvider theme={theme}>
            <DetailSong />
        </ThemeProvider>
    );
};

describe('Pruebas del componente DetailSong', () => {

    beforeEach(() => {
        jest.clearAllMocks();

        useParams.mockReturnValue({ id: '12345' });
        useNavigate.mockReturnValue(mockNavigate);
    });

    test('Se muestra el mensaje de carga de los detalles', () => {

        axios.get.mockReturnValue(new Promise(() => {}));

        renderDetailSong();

        expect(
            screen.getByText('Cargando detalles del álbum...')
        ).toBeInTheDocument();
    });

    test('Se muestran correctamente los detalles del álbum', async () => {

        axios.get.mockResolvedValue({
            data: {
                album: [mockAlbum]
            }
        });

        renderDetailSong();

        expect(
            await screen.findByText('El Silencio')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Caifanes')
        ).toBeInTheDocument();

        expect(
            screen.getByText('1992')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Rock')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Rock alternativo')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Álbum de estudio de Caifanes.')
        ).toBeInTheDocument();

        expect(axios.get).toHaveBeenCalledWith(
            'https://www.theaudiodb.com/api/v1/json/123/album.php?m=12345'
        );
    });

    test('Se muestra el mensaje cuando no se encuentra el álbum', async () => {

        axios.get.mockResolvedValue({
            data: {
                album: []
            }
        });

        renderDetailSong();

        expect(
            await screen.findByText('No se encontró el álbum.')
        ).toBeInTheDocument();
    });

    test('Se muestra el mensaje cuando ocurre un error', async () => {

        const consoleError = jest.spyOn(console, 'error')
            .mockImplementation(() => {});

        axios.get.mockRejectedValue(new Error('Error de conexión'));

        renderDetailSong();

        expect(
            await screen.findByText(
                'No se pudieron cargar los detalles del álbum.'
            )
        ).toBeInTheDocument();

        consoleError.mockRestore();
    });

    test('Se muestra Sin portada disponible cuando no hay imagen', async () => {

        axios.get.mockResolvedValue({
            data: {
                album: [{
                    ...mockAlbum,
                    strAlbumThumb: null
                }]
            }
        });

        renderDetailSong();

        expect(
            await screen.findByText('Sin portada disponible')
        ).toBeInTheDocument();
    });

    test('Se muestran los valores alternativos cuando faltan datos', async () => {

        axios.get.mockResolvedValue({
            data: {
                album: [{
                    idAlbum: '12345',
                    strAlbumThumb: null
                }]
            }
        });

        renderDetailSong();

        expect(
            await screen.findByText('Artista desconocido')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('heading', {
                name: 'Álbum sin título'
            })
        ).toBeInTheDocument();

        expect(
            screen.getAllByText('No disponible')
        ).toHaveLength(3);

        expect(
            screen.getByText(
                'No hay una descripción disponible para este álbum.'
            )
        ).toBeInTheDocument();
    });

    test('El botón Volver al inicio ejecuta la navegación', async () => {

        axios.get.mockResolvedValue({
            data: {
                album: [mockAlbum]
            }
        });

        renderDetailSong();

        const button = await screen.findByRole('button', {
            name: '← Volver al inicio'
        });

        fireEvent.click(button);

        expect(mockNavigate).toHaveBeenCalledWith('/');
    });

});
