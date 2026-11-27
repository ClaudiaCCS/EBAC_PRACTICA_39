
import { renderHook, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import axios from 'axios';

import useFetchSong from '../Hooks/useFetchSong';

jest.mock('axios');

describe('Pruebas del hook useFetchSong', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('El hook inicia con sus valores predeterminados', () => {
        const { result } = renderHook(() => useFetchSong());

        expect(result.current.songs).toEqual([]);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe(null);
    });

    test('No realiza una búsqueda cuando el nombre del artista está vacío', async () => {
        const { result } = renderHook(() => useFetchSong());

        await act(async () => {
            await result.current.searchSongs('');
        });

        expect(axios.get).not.toHaveBeenCalled();
        expect(result.current.songs).toEqual([]);
        expect(result.current.isLoading).toBe(false);
    });

    test('Realiza la búsqueda y obtiene los álbumes correctamente', async () => {
        const mockAlbums = [
            {
                idAlbum: '123',
                strAlbum: 'El Silencio',
                strArtist: 'Caifanes',
                intYearReleased: '1992'
            },
            {
                idAlbum: '456',
                strAlbum: 'Volumen II',
                strArtist: 'Caifanes',
                intYearReleased: '1994'
            }
        ];

        axios.get.mockResolvedValue({
            data: {
                album: mockAlbums
            }
        });

        const { result } = renderHook(() => useFetchSong());

        await act(async () => {
            await result.current.searchSongs('  Caifanes  ');
        });

        expect(axios.get).toHaveBeenCalledWith(
            'https://www.theaudiodb.com/api/v1/json/123/searchalbum.php?s=Caifanes'
        );

        expect(result.current.songs).toEqual(mockAlbums);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe(null);
    });

    test('Devuelve un arreglo vacío cuando la API no encuentra álbumes', async () => {
        axios.get.mockResolvedValue({
            data: {
                album: null
            }
        });

        const { result } = renderHook(() => useFetchSong());

        await act(async () => {
            await result.current.searchSongs('Artista desconocido');
        });

        expect(result.current.songs).toEqual([]);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe(null);
    });

    test('Maneja correctamente los errores de la consulta', async () => {
        const mockError = new Error('Error de conexión');

        axios.get.mockRejectedValue(mockError);

        const consoleError = jest
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        const { result } = renderHook(() => useFetchSong());

        await act(async () => {
            await result.current.searchSongs('Caifanes');
        });

        await waitFor(() => {
            expect(result.current.error).toBe(mockError);
        });

        expect(result.current.songs).toEqual([]);
        expect(result.current.isLoading).toBe(false);

        consoleError.mockRestore();
    });

});
