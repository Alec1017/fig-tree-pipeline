import {run} from '@subsquid/batch-processor'
import {augmentBlock} from '@subsquid/solana-objects'
import {DataSourceBuilder, SolanaRpcClient} from '@subsquid/solana-stream'
import {TypeormDatabase} from '@subsquid/typeorm-store'
import * as pumpAmm from '../abi/pump-amm'
import {PumpAmmTrade} from '../model'
import tokens from '../data/migrated-tokens.json'

// Get all the mints from the tokens.json file
const mints = tokens.map(token => token.base_mint);

// First we create a DataSource - component,
// that defines where to get the data and what data should we get.
const dataSource = new DataSourceBuilder()
    // Provide Subsquid Network Gateway URL.
    .setGateway('https://v2.archive.subsquid.io/network/solana-mainnet')
    // Subsquid Network is always about 1000 blocks behind the head.
    // We must use regular RPC endpoint to get through the last mile
    // and stay on top of the chain.
    // This is a limitation, and we promise to lift it in the future!
    .setRpc(process.env.SOLANA_NODE == null ? undefined : {
        client: new SolanaRpcClient({
            url: process.env.SOLANA_NODE,
            // rateLimit: 100 // requests per sec
        }),
        strideConcurrency: 10
    })
    // september 2nd to september 5th
    .setBlockRange({from: 342296329, to: 342835526})
    .setFields({
        block: { // block header fields
            timestamp: true
        },
        transaction: { // transaction fields
            signatures: true,
            accountKeys: true,
            numRequiredSignatures: true,
            err: true,
        },
        instruction: { // instruction fields
            programId: true,
            accounts: true,
            data: true
        },
        tokenBalance: { // token balance record fields
            preOwner: true,
        },
        log: {
            programId: true,
            message: true,
            kind: true,
        }
    })
    .addInstruction({
        where: {
            programId: [pumpAmm.programId],
            d8: [pumpAmm.instructions.buy.d8, pumpAmm.instructions.sell.d8],
            a3: mints, // accounts to filter for
            isCommitted: true,
        },
        include: {
            innerInstructions: true,
            transaction: true,
            logs: true,
        }
    }).build()


// For full configuration details please consult
// https://github.com/subsquid/squid-sdk/blob/278195bd5a5ed0a9e24bfb99ee7bbb86ff94ccb3/typeorm/typeorm-config/src/config.ts#L21
const database = new TypeormDatabase()


// Now we are ready to start data processing
run(dataSource, database, async ctx => {
    // Get all the blocks
    let blocks = ctx.blocks.map(augmentBlock)

    // Define our pump trades
    let trades: PumpAmmTrade[] = []


    // this is how to get that hex to base64 in python:
    // def hex_to_base64(hex_str):
    //     # Remove '0x' prefix if present
    //     hex_str = hex_str.lstrip('0x')
    //     bytes_data = bytes.fromhex(hex_str)
    //     return base64.b64encode(bytes_data).decode()
    //

    const buyAmmEventD8 = 'Z/RSHyz1d3';
    const sellAmmEventD8 = 'Pi83CqUD3C';

    for (let block of blocks) {
        for (let log of block.logs) {
            const ins = log.instruction!;
            const tx = ins.transaction!;

            if (log.programId !== pumpAmm.programId) continue
            if (log.kind !== 'data') continue
            if (tx.err) continue

            // Get the signers of the transaction
            const signers = tx.accountKeys.slice(0, tx.numRequiredSignatures);

            const sig = tx.signatures[0];
            const baseMint = ins.accounts[3];
            const quoteMint = ins.accounts[4];

            switch (log.message.slice(0, 10)) {
                case buyAmmEventD8:
                    try {
                        const buyEvent = pumpAmm.events.BuyEvent.decodeData(
                            Buffer.from(log.message, 'base64')
                        );

                        const buy = new PumpAmmTrade({
                            id: ins.id,
                            slot: block.header.slot,
                            signer: signers[0],
                            signature: sig,
                            timestamp: new Date(block.header.timestamp * 1000),
                            baseMint,
                            quoteMint,
                            baseAmountIn: null,
                            baseAmountOut: buyEvent.baseAmountOut,
                            maxQuoteAmountIn: buyEvent.maxQuoteAmountIn,
                            minQuoteAmountOut: null,
                            userBaseTokenReserves: buyEvent.userBaseTokenReserves,
                            userQuoteTokenReserves: buyEvent.userQuoteTokenReserves,
                            poolBaseTokenReserves: buyEvent.poolBaseTokenReserves,
                            poolQuoteTokenReserves: buyEvent.poolQuoteTokenReserves,
                            quoteAmountIn: buyEvent.quoteAmountIn,
                            quoteAmountOut: null,
                            lpFeeBasisPoints: buyEvent.lpFeeBasisPoints,
                            lpFee: buyEvent.lpFee,
                            protocolFeeBasisPoints: buyEvent.protocolFeeBasisPoints,
                            protocolFee: buyEvent.protocolFee,
                            quoteAmountInWithLpFee: buyEvent.quoteAmountInWithLpFee,
                            quoteAmountOutWithoutLpFee: null,
                            userQuoteAmountIn: buyEvent.userQuoteAmountIn,
                            userQuoteAmountOut: null,
                            pool: buyEvent.pool,
                            user: buyEvent.user,
                            userBaseTokenAccount: buyEvent.userBaseTokenAccount,
                            userQuoteTokenAccount: buyEvent.userQuoteTokenAccount,
                            protocolFeeRecipient: buyEvent.protocolFeeRecipient,
                            protocolFeeRecipientTokenAccount:
                              buyEvent.protocolFeeRecipientTokenAccount,
                          });
              
                          trades.push(buy);
                    } catch (error) {
                        console.error(error)
                    }
                    break;

                case sellAmmEventD8:
                    try {
                        const sellEvent = pumpAmm.events.SellEvent.decodeData(
                            Buffer.from(log.message, 'base64')
                        );

                        const sell = new PumpAmmTrade({
                            id: ins.id,
                            slot: block.header.slot,
                            signature: sig,
                            signer: signers[0],
                            timestamp: new Date(block.header.timestamp * 1000),
                            baseMint,
                            quoteMint,
                            baseAmountIn: sellEvent.baseAmountIn,
                            baseAmountOut: null,
                            maxQuoteAmountIn: null,
                            minQuoteAmountOut: sellEvent.minQuoteAmountOut,
                            userBaseTokenReserves: sellEvent.userBaseTokenReserves,
                            userQuoteTokenReserves: sellEvent.userQuoteTokenReserves,
                            poolBaseTokenReserves: sellEvent.poolBaseTokenReserves,
                            poolQuoteTokenReserves: sellEvent.poolQuoteTokenReserves,
                            quoteAmountIn: null,
                            quoteAmountOut: sellEvent.quoteAmountOut,
                            lpFeeBasisPoints: sellEvent.lpFeeBasisPoints,
                            lpFee: sellEvent.lpFee,
                            protocolFeeBasisPoints: sellEvent.protocolFeeBasisPoints,
                            protocolFee: sellEvent.protocolFee,
                            quoteAmountInWithLpFee: null,
                            quoteAmountOutWithoutLpFee: sellEvent.quoteAmountOutWithoutLpFee,
                            userQuoteAmountIn: null,
                            userQuoteAmountOut: sellEvent.userQuoteAmountOut,
                            pool: sellEvent.pool,
                            user: sellEvent.user,
                            userBaseTokenAccount: sellEvent.userBaseTokenAccount,
                            userQuoteTokenAccount: sellEvent.userQuoteTokenAccount,
                            protocolFeeRecipient: sellEvent.protocolFeeRecipient,
                            protocolFeeRecipientTokenAccount:
                              sellEvent.protocolFeeRecipientTokenAccount,
                          });

                          trades.push(sell);
                    } catch (error) {
                        console.error(error)
                    }
                    break;
            }
        }
    }

    await ctx.store.insert(trades)
})
