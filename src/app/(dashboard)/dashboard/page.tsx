import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const stats = [
  { name: 'Aktywne zlecenia', value: '0', color: 'text-blue-500' },
  { name: 'Kontrakty', value: '0', color: 'text-green-500' },
  { name: 'Zarobki (USDC)', value: '0', color: 'text-accent' },
  { name: 'Oczekujące', value: '0', color: 'text-amber-500' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-secondary">{stat.name}</p>
                  <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Ostatnie zlecenia</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary text-sm">Brak zleceń. Utwórz pierwsze zlecenie!</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Aktywne kontrakty</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary text-sm">Brak aktywnych kontraktów.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
