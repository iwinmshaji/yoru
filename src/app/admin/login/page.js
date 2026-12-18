import LoginForm from '@/components/admin/LoginForm';

export const metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <LoginForm />
    </div>
  );
}
