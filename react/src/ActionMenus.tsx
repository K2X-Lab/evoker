import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { componentMotion } from './component-motion.js';
import type { MotionComponentProps } from './component-motion.js';
import { Button } from './button.js';
import { DialogParts as Dialog } from './overlays.js';
import { Combobox } from './Combobox.js';
import { Menu } from './Menu.js';
import type { MenuItem, MenuProps } from './Menu.js';

export interface CommandPaletteProps extends MotionComponentProps<'command-palette'> {
  items: readonly MenuItem[];
  onSelect: (item: MenuItem) => void;
  trigger?: ReactNode;
  label?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const CommandPalette = /* @__PURE__ */ componentMotion(function CommandPalette({
  items, onSelect, label = 'Commands', trigger = label, open, onOpenChange,
}: CommandPaletteProps) {
  const input = useRef<HTMLInputElement>(null);
  const [localOpen, setLocalOpen] = useState(false);
  function changeOpen(next: boolean) {
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  }
  return <Dialog.Root open={open ?? localOpen} onOpenChange={changeOpen}>
    <Dialog.Trigger render={<Button />}>{trigger}</Dialog.Trigger>
    <Dialog.Portal><Dialog.Backdrop /><Dialog.Content initialFocus={input}>
      <div className="evoker-commands">
        <Dialog.Title>{label}</Dialog.Title>
        <Dialog.Close render={<Button variant="ghost" size="icon" />} aria-label="Close commands">×</Dialog.Close>
        <Combobox.Root<MenuItem> inline open autoHighlight items={items} itemToStringLabel={item => item.label}
          itemToStringValue={item => item.id} onValueChange={item => {
            if (!item || item.disabled) return;
            changeOpen(false);
            onSelect(item);
          }}>
          <Combobox.Input ref={input} aria-label="Search commands" placeholder="Search commands" />
          <Combobox.Empty>No matching commands.</Combobox.Empty>
          <Combobox.List>{(item: MenuItem) => <Combobox.Item key={item.id} value={item} disabled={item.disabled}>
            <strong>{item.label}</strong>{item.description && <small>{item.description}</small>}
          </Combobox.Item>}</Combobox.List>
        </Combobox.Root>
      </div>
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}, 'command-palette');

export interface RadialMenuProps extends Omit<MenuProps, 'motionConfig' | 'slotProps'>, MotionComponentProps<'radial-menu'> {}

export const RadialMenu = /* @__PURE__ */ componentMotion(function RadialMenu({
  className = '', items, bindings, ...props
}: RadialMenuProps) {
  return <div className={`evoker-radial ${className}`} data-ring={items.length >= 3 && items.length <= 6 && items.every(item => item.label.length <= 12 && !item.description)}>
    <Menu {...props} items={items} bindings={{ up: ['ArrowUp', 'ArrowLeft'], down: ['ArrowDown', 'ArrowRight'], ...bindings }}
      style={{ '--evoker-item-count': items.length, ...props.style } as React.CSSProperties} />
  </div>;
}, 'radial-menu');
