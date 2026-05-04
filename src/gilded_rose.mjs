const AGED_BRIE = "Aged Brie";
const BACKSTAGE = "Backstage passes to a TAFKAL80ETC concert";
const SULFURAS = "Sulfuras, Hand of Ragnaros";
const MAX_QUALITY = 50;

function isSulfuras(item) {
  return item.name === SULFURAS;
}

function isAgedBrie(item) {
  return item.name === AGED_BRIE;
}

function isBackstage(item) {
  return item.name === BACKSTAGE;
}

function isConjured(item) {
  return item.name.startsWith("Conjured");
}

function normalQualityLossPerStep(item) {
  return isConjured(item) ? 2 : 1;
}

function degradesLikeNormalItem(item) {
  return !isAgedBrie(item) && !isBackstage(item);
}

/** One step of quality change for the current calendar day, before sellIn is decremented. */
function updateQualityForCurrentDay(item) {
  if (degradesLikeNormalItem(item)) {
    if (item.quality > 0 && !isSulfuras(item)) {
      const loss = normalQualityLossPerStep(item);
      item.quality = Math.max(0, item.quality - loss);
    }
    return;
  }

  if (item.quality >= MAX_QUALITY) {
    return;
  }

  item.quality++;

  if (!isBackstage(item)) {
    return;
  }

  if (item.sellIn < 11 && item.quality < MAX_QUALITY) {
    item.quality++;
  }
  if (item.sellIn < 6 && item.quality < MAX_QUALITY) {
    item.quality++;
  }
}

function ageSellInByOneDay(item) {
  if (!isSulfuras(item)) {
    item.sellIn--;
  }
}

/** Extra quality rules once the item is past its sell-by date (sellIn < 0). */
function updateQualityWhenExpired(item) {
  if (item.sellIn >= 0) {
    return;
  }

  if (isAgedBrie(item)) {
    if (item.quality < MAX_QUALITY) {
      item.quality++;
    }
    return;
  }

  if (isBackstage(item)) {
    item.quality = 0;
    return;
  }

  if (item.quality > 0 && !isSulfuras(item)) {
    const loss = normalQualityLossPerStep(item);
    item.quality = Math.max(0, item.quality - loss);
  }
}

function updateItem(item) {
  updateQualityForCurrentDay(item);
  ageSellInByOneDay(item);
  updateQualityWhenExpired(item);
}

export class Item {
  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

export class Shop {
  constructor(items = []) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      updateItem(item);
    }
    return this.items;
  }
}
