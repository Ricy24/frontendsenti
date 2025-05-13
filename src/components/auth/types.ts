export interface AuthFormData {
    nombre: string;
    telefono: string;
    phoneCountryCode: string;
    email: string;
    password: string;
    birthdate: Date | null;
    gender: string;
    profilePic: File | null;
    profilePicPreview: string | null;
  }
  
  export interface AuthState extends AuthFormData {
    step: number;
    isRegistering: boolean;
    isResettingPassword: boolean;
    isGoogleNewUser: boolean;
    loading: boolean;
    moderationLoading: boolean;
    showPassword: boolean;
  }
  
  export interface InputFieldProps {
    id: string;
    label: string;
    type?: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    required?: boolean;
    icon?: React.ElementType;
    error?: string;
    className?: string;
    children?: React.ReactNode;
  }