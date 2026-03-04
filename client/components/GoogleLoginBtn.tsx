"use client";

import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';

export default function GoogleLoginBtn({ onLoginError }: { onLoginError: (message: string) => void }) {
    const { googleLogin } = useAuth();

    return (
        <div className="w-full flex justify-center mt-4">
            <GoogleLogin
                onSuccess={async (credentialResponse) => {
                    if (credentialResponse.credential) {
                        try {
                            await googleLogin(credentialResponse.credential);
                        } catch (error: any) {
                            const message = error.response?.data?.message || 'Error al iniciar sesión con Google';
                            onLoginError(message);
                        }
                    }
                }}
                onError={() => {
                    onLoginError('Error al inicializar el botón de Google');
                }}
            />
        </div>
    );
}
