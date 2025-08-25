import { Component, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { ChatMessage, GeminiContent } from './types';
import { GeminiChatService } from './gemini-chat.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styles: [
    `
      .chat {
        max-width: 800px;
        margin: 24px auto;
        padding: 16px;
        border: 1px solid #e5e7eb;
        border-radius: 16px;
      }
      .msg {
        white-space: pre-wrap;
        padding: 8px 12px;
        border-radius: 12px;
        margin: 8px 0;
      }
      .user {
        background: #eef2ff;
        align-self: flex-end;
      }
      .model {
        background: #f1f5f9;
        align-self: flex-start;
      }
      .row {
        display: flex;
      }
      .col {
        display: flex;
        flex-direction: column;
        width: 100%;
      }
      .input {
        display: flex;
        gap: 8px;
        margin-top: 12px;
      }
      button {
        padding: 8px 12px;
        border-radius: 10px;
        border: 1px solid #e5e7eb;
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    `,
  ],
  template: `
    <div class="chat col">
      <h2>Chatbot (Gemini)</h2>

      <div class="col" #scrollRef>
        <div
          *ngFor="let m of messages()"
          class="msg"
          [class.user]="m.role === 'user'"
          [class.model]="m.role === 'model'"
        >
          <strong>{{ m.role === 'user' ? 'Tú' : 'Bot' }}:</strong>
          <div>{{ m.text }}</div>
        </div>
        <div *ngIf="loading()" class="msg model">Escribiendo…</div>
      </div>

      <form (submit)="onSend($event)" class="input">
        <input
          [formControl]="fc"
          placeholder="Escribe tu mensaje…"
          style="flex:1"
        />
        <button type="submit" [disabled]="loading() || fc.invalid">
          Enviar
        </button>
        <button type="button" (click)="onClear()" [disabled]="loading()">
          Limpiar
        </button>
      </form>
    </div>
  `,
})
export class ChatComponent {
  // Cambia a true para usar la demo de navegador (A). En prod, mantenlo en false.
  useWebDemo = false;

  messages = signal<ChatMessage[]>([
    { role: 'user', text: 'Eres un asistente de ia para conversaciones de proposito general' },
  ]);
  loading = signal(false);
  fc = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  constructor(private webSvc: GeminiChatService) {}

  private toHistory(): GeminiContent[] {
    return this.messages().map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));
  }

  async onSend(ev: Event) {
    ev.preventDefault();
    const text = this.fc.value.trim();
    if (!text) return;

    this.messages.update((arr) => [...arr, { role: 'user', text }]);
    this.fc.setValue('');
    this.loading.set(true);

    try {
      const history = this.toHistory();
      const reply =  await this.webSvc.sendMessage(text, history);

      this.messages.update((arr) => [...arr, { role: 'model', text: reply }]);
    } catch (err: any) {
      this.messages.update((arr) => [
        ...arr,
        { role: 'model', text: `Error: ${String(err)}` },
      ]);
    } finally {
      this.loading.set(false);
    }
  }

  onClear() {
    this.messages.set([
      { role: 'user', text: 'Eres un asistente de ia para conversaciones de proposito general' },
    ]);
    this.fc.setValue('');
  }
}
