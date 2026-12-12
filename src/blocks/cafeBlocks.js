import * as Blockly from 'blockly';

export const CAFE_THEME = Blockly.Theme.defineTheme('cafeBloquesTheme', {
  base: Blockly.Themes.Classic,
  fontStyle: {
    family: 'sans-serif',
    weight: 'bold',
    size: 13.5,
  },
  startHats: null,
});

export function registerCafeBlocks() {
  Blockly.Blocks['avanzar_cafetal'] = {
    init: function () {
      this.appendDummyInput().appendField('Avanzar 1 surco');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(120);
      this.setTooltip('Avanza una casilla en la dirección actual');
    },
  };

  Blockly.Blocks['girar_izquierda'] = {
    init: function () {
      this.appendDummyInput().appendField('Girar a la izquierda ↺');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(160);
      this.setTooltip('Gira 90 grados hacia la izquierda');
    },
  };

  Blockly.Blocks['girar_derecha'] = {
    init: function () {
      this.appendDummyInput().appendField('Girar a la derecha ↻');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(160);
      this.setTooltip('Gira 90 grados hacia la derecha');
    },
  };

  Blockly.Blocks['recolectar_cereza'] = {
    init: function () {
      this.appendDummyInput().appendField('Recolectar cereza madura');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(350);
      this.setTooltip('Cosecha la cereza si estás en su casilla');
    },
  };

  Blockly.Blocks['repetir_veces'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Repetir')
        .appendField(new Blockly.FieldNumber(3, 1, 20, 1), 'TIMES')
        .appendField('veces');
      this.appendStatementInput('DO').appendField('hacer:');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
      this.setTooltip('Repite los bloques que pongas adentro la cantidad de veces indicada');
    },
  };
}

export const DEFAULT_TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Movimiento',
      colour: '120',
      contents: [
        { kind: 'block', type: 'avanzar_cafetal' },
        { kind: 'block', type: 'girar_izquierda' },
        { kind: 'block', type: 'girar_derecha' },
      ],
    },
    {
      kind: 'category',
      name: 'Cosecha',
      colour: '350',
      contents: [{ kind: 'block', type: 'recolectar_cereza' }],
    },
    {
      kind: 'category',
      name: 'Bucles',
      colour: '210',
      contents: [{ kind: 'block', type: 'repetir_veces' }],
    },
  ],
};