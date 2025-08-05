import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Dashboard from '@/components/Dashboard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, TrendingUp, Target, Shield, LogIn } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Memuat aplikasi...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Dashboard />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/10 rounded-2xl">
              <Wallet className="h-16 w-16 text-primary" />
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            TabunganKu
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Aplikasi pengelolaan tabungan pribadi yang membantu Anda mencapai tujuan keuangan dengan mudah dan aman
          </p>
          <Button size="lg" onClick={() => navigate('/auth')} className="text-lg px-8 py-6">
            <LogIn className="mr-2 h-5 w-5" />
            Mulai Menabung Sekarang
          </Button>
        </div>

        {/* Features Section */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-16">
          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader>
              <div className="p-2 bg-primary/10 rounded-lg w-fit">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Visualisasi Progress</CardTitle>
              <CardDescription>
                Lihat perkembangan tabungan Anda dengan grafik dan chart yang mudah dipahami
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader>
              <div className="p-2 bg-primary/10 rounded-lg w-fit">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Target Tabungan</CardTitle>
              <CardDescription>
                Tetapkan target dan pantau progress menuju tujuan keuangan Anda
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader>
              <div className="p-2 bg-primary/10 rounded-lg w-fit">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Aman & Terpercaya</CardTitle>
              <CardDescription>
                Data Anda tersimpan dengan aman menggunakan teknologi enkripsi terdepan
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Benefits Section */}
        <div className="bg-card/50 rounded-2xl p-8 mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Kenapa Memilih TabunganKu?</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">✨ Fitur Lengkap</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Pencatatan tabungan dengan tanggal dan catatan</li>
                <li>• Riwayat lengkap semua transaksi</li>
                <li>• Grafik pertumbuhan tabungan</li>
                <li>• Target dan tracking progress</li>
                <li>• Catatan dan reminder personal</li>
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">🚀 Mudah Digunakan</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Interface yang intuitif dan modern</li>
                <li>• Dapat diakses dari perangkat manapun</li>
                <li>• Sinkronisasi data real-time</li>
                <li>• Gratis dan tanpa iklan</li>
                <li>• Dukungan bahasa Indonesia</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Siap Mulai Menabung?</h2>
          <p className="text-muted-foreground mb-8">
            Bergabunglah dengan ribuan pengguna yang sudah merasakan kemudahan mengelola tabungan
          </p>
          <Button size="lg" onClick={() => navigate('/auth')} className="text-lg px-8 py-6">
            Daftar Gratis Sekarang
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
