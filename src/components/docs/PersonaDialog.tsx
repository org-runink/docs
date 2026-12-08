import { useState } from "react";
import { Cable, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  defaultPersona,
  setApplicationPersona,
  type ApplicationPersona,
} from "@/lib/docs/chat-session";
import type { ProductMeta } from "@/lib/docs/types";
import { useChatSession } from "./ChatSessionProvider";

export function PersonaDialog({
  product,
  open,
  onOpenChange,
}: {
  product: ProductMeta;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { session, setSession } = useChatSession();
  const [draft, setDraft] = useState<ApplicationPersona>(
    () => session.personas[product.id] ?? defaultPersona(product.id, product.name),
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product.name} agent settings</DialogTitle>
          <DialogDescription>
            Changes apply to {product.name} in this tab only and are cleared on reload.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="persona">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="persona">Application persona</TabsTrigger>
            <TabsTrigger value="access">Agent access</TabsTrigger>
          </TabsList>
          <TabsContent value="persona" className="space-y-4 pt-3">
            <div className="space-y-2">
              <Label htmlFor="persona-name">Agent name</Label>
              <Input
                id="persona-name"
                maxLength={80}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="persona-tone">Conversation tone</Label>
              <Select
                value={draft.tone}
                onValueChange={(tone) => {
                  if (tone === "friendly" || tone === "concise" || tone === "technical")
                    setDraft({ ...draft, tone });
                }}
              >
                <SelectTrigger id="persona-tone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="friendly">Friendly & clear</SelectItem>
                  <SelectItem value="concise">Concise & direct</SelectItem>
                  <SelectItem value="technical">Technical & detailed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="persona-instructions">Persona instructions</Label>
              <Textarea
                id="persona-instructions"
                value={draft.instructions}
                maxLength={4000}
                rows={5}
                onChange={(e) => setDraft({ ...draft, instructions: e.target.value })}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Saved on this device. Live replies are not enabled in this build.
            </p>
            <DialogFooter className="gap-2">
              <Button
                variant="ghost"
                onClick={() => setDraft(defaultPersona(product.id, product.name))}
              >
                <RotateCcw /> Reset
              </Button>
              <Button
                disabled={!draft.name.trim()}
                onClick={() => {
                  setSession((current) =>
                    setApplicationPersona(current, product.id, {
                      ...draft,
                      name: draft.name.trim(),
                    }),
                  );
                  onOpenChange(false);
                }}
              >
                <Save /> Apply for this session
              </Button>
            </DialogFooter>
          </TabsContent>
          <TabsContent value="access" className="space-y-5 py-4">
            <div className="flex items-start gap-3">
              <Cable className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
              <div>
                <h3 className="font-medium">A2A · Not connected</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Agent-to-agent messaging needs an A2A endpoint and authorized agent access.
                  Neither an endpoint nor an Agent Card is active yet.
                </p>
              </div>
            </div>
            <dl className="space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Application</dt>
                <dd>{product.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Human chat</dt>
                <dd>Not connected</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Conversation storage</dt>
                <dd>None</dd>
              </div>
            </dl>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
