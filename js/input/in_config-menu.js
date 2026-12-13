// → in_config-menu.md#file
// @role: input blocking for the config menu, pointer only. Escape lives in in_keyboard.js like every other key
import { ConfigMenuModule } from '../ui/ui_config-menu.js';

export const InConfigMenu = {
  init() {
    // → in_config-menu.md#init
  },

  handleDown(e) {
    const menu = document.getElementById('config-menu');
    if (!menu || menu.style.display === 'none') return false;
    if (menu.contains(e.target)) {
      e.stopPropagation();
      return true;
    }
    return false;
  }
};
