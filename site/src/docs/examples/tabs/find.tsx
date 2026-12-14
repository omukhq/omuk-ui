import { Tabs, TabsContent, TabsList, TabsTrigger } from '@omuk/ui/tabs';

// The padding sits on a box inside each panel, not on the panel: a panel
// that is hidden until found must keep its own box empty of display,
// padding and borders.
export default function TabsFind() {
  return (
    <Tabs defaultValue="billing" className="w-full">
      <TabsList variant="line" aria-label="Help">
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="regions">Regions</TabsTrigger>
        <TabsTrigger value="limits">Limits</TabsTrigger>
      </TabsList>
      <TabsContent value="billing" hiddenUntilFound>
        <div className="py-4 text-muted">
          Invoices go out on the first day of each month.
        </div>
      </TabsContent>
      <TabsContent value="regions" hiddenUntilFound>
        <div className="py-4 text-muted">
          Each project runs in Frankfurt, Virginia or Singapore.
        </div>
      </TabsContent>
      <TabsContent value="limits" hiddenUntilFound>
        <div className="py-4 text-muted">
          A project can hold 500 deployments a day.
        </div>
      </TabsContent>
    </Tabs>
  );
}
