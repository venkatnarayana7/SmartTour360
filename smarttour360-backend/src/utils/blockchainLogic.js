const SHA256 = require('crypto-js/sha256');

class TravelBlock {
  constructor(timestamp, data, previousHash = '') {
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return SHA256(this.previousHash + this.timestamp + JSON.stringify(this.data)).toString();
  }
}

class TravelLedger {
  constructor() {
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock() {
    return new TravelBlock(new Date().toISOString(), "Genesis Block - SmartTour360 Start", "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  // NEW: Get the latest hash
  getLatestHash() {
    return this.getLatestBlock().hash;
  }

  addRecord(data) {
    const newBlock = new TravelBlock(new Date().toISOString(), data, this.getLatestBlock().hash);
    this.chain.push(newBlock);
    return newBlock;
  }
}

const smartTourLedger = new TravelLedger();
module.exports = { smartTourLedger };