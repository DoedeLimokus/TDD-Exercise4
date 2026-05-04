import { describe, test } from "vitest";
import { expect } from "chai";
import { Item, Shop } from "../src/gilded_rose.mjs";

function afterOneDay(name, sellIn, quality) {
  const shop = new Shop([new Item(name, sellIn, quality)]);
  return shop.updateQuality()[0];
}

describe("Gilded Rose", () => {
  describe("normal items", () => {
    test("lowers quality and sellIn by 1 each day", () => {
      const item = afterOneDay("+5 Dexterity Vest", 10, 20);
      expect(item.sellIn).to.equal(9);
      expect(item.quality).to.equal(19);
    });

    test("does not lower quality below 0", () => {
      const item = afterOneDay("foo", 5, 0);
      expect(item.quality).to.equal(0);
      expect(item.sellIn).to.equal(4);
    });

    test("degrades twice as fast after the sell-by date", () => {
      const item = afterOneDay("foo", 0, 7);
      expect(item.sellIn).to.equal(-1);
      expect(item.quality).to.equal(5);
    });

    test("past sell date still respects quality floor at 0", () => {
      const item = afterOneDay("foo", 0, 1);
      expect(item.quality).to.equal(0);
    });

    test("when sellIn is already negative, degrades by 2 per day", () => {
      const item = afterOneDay("foo", -1, 7);
      expect(item.sellIn).to.equal(-2);
      expect(item.quality).to.equal(5);
    });
  });

  describe("Conjured items", () => {
    test("degrade in quality twice as fast as normal before sell-by", () => {
      const item = afterOneDay("Conjured Mana Cake", 3, 6);
      expect(item.name).to.equal("Conjured Mana Cake");
      expect(item.sellIn).to.equal(2);
      expect(item.quality).to.equal(4);
    });

    test("on sell-by day lose twice as much as a normal item (two steps, each doubled)", () => {
      const item = afterOneDay("Conjured Mana Cake", 0, 7);
      expect(item.sellIn).to.equal(-1);
      expect(item.quality).to.equal(3);
    });

    test("when already past sell-by, lose 4 quality per day (twice the normal 2)", () => {
      const item = afterOneDay("Conjured Mana Cake", -1, 9);
      expect(item.sellIn).to.equal(-2);
      expect(item.quality).to.equal(5);
    });

    test("never lowers quality below 0", () => {
      const item = afterOneDay("Conjured Mana Cake", 3, 1);
      expect(item.quality).to.equal(0);
    });
  });

  describe("Aged Brie", () => {
    test("increases in quality over time", () => {
      const item = afterOneDay("Aged Brie", 5, 10);
      expect(item.sellIn).to.equal(4);
      expect(item.quality).to.equal(11);
    });

    test("never exceeds quality 50", () => {
      const item = afterOneDay("Aged Brie", 5, 50);
      expect(item.quality).to.equal(50);
    });

    test("increases by 2 the day after sell-by (before date passes twice in one update)", () => {
      const item = afterOneDay("Aged Brie", 0, 10);
      expect(item.sellIn).to.equal(-1);
      expect(item.quality).to.equal(12);
    });

    test("after sell-by still respects cap 50", () => {
      const item = afterOneDay("Aged Brie", 0, 49);
      expect(item.quality).to.equal(50);
    });
  });

  describe("Sulfuras, Hand of Ragnaros", () => {
    test("never changes sellIn or quality", () => {
      const item = afterOneDay("Sulfuras, Hand of Ragnaros", 5, 80);
      expect(item.sellIn).to.equal(5);
      expect(item.quality).to.equal(80);
    });

    test("unchanged even when sell-by has passed", () => {
      const item = afterOneDay("Sulfuras, Hand of Ragnaros", -1, 80);
      expect(item.sellIn).to.equal(-1);
      expect(item.quality).to.equal(80);
    });
  });

  describe("Backstage passes to a TAFKAL80ETC concert", () => {
    test("increases by 1 when more than 10 days remain", () => {
      const item = afterOneDay("Backstage passes to a TAFKAL80ETC concert", 15, 20);
      expect(item.sellIn).to.equal(14);
      expect(item.quality).to.equal(21);
    });

    test("increases by 2 when 10 days or fewer remain", () => {
      const item = afterOneDay("Backstage passes to a TAFKAL80ETC concert", 10, 20);
      expect(item.sellIn).to.equal(9);
      expect(item.quality).to.equal(22);
    });

    test("increases by 2 when between 6 and 10 days inclusive of upper bound", () => {
      const item = afterOneDay("Backstage passes to a TAFKAL80ETC concert", 6, 10);
      expect(item.sellIn).to.equal(5);
      expect(item.quality).to.equal(12);
    });

    test("increases by 3 when 5 days or fewer remain", () => {
      const item = afterOneDay("Backstage passes to a TAFKAL80ETC concert", 5, 20);
      expect(item.sellIn).to.equal(4);
      expect(item.quality).to.equal(23);
    });

    test("quality never exceeds 50 from combined increments", () => {
      const item = afterOneDay("Backstage passes to a TAFKAL80ETC concert", 5, 48);
      expect(item.quality).to.equal(50);
    });

    test("drops to 0 after the concert (sell-by passed)", () => {
      const item = afterOneDay("Backstage passes to a TAFKAL80ETC concert", 0, 20);
      expect(item.sellIn).to.equal(-1);
      expect(item.quality).to.equal(0);
    });
  });

  describe("Shop", () => {
    test("updates every item in the list", () => {
      const shop = new Shop([
        new Item("normal", 10, 10),
        new Item("Aged Brie", 10, 10),
      ]);
      shop.updateQuality();
      expect(shop.items[0].quality).to.equal(9);
      expect(shop.items[1].quality).to.equal(11);
    });

    test("returns the same items array", () => {
      const items = [new Item("foo", 0, 0)];
      const shop = new Shop(items);
      expect(shop.updateQuality()).to.equal(items);
    });
  });
});
