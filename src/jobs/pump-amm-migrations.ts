import {run} from '@subsquid/batch-processor'
import {augmentBlock} from '@subsquid/solana-objects'
import {DataSourceBuilder, SolanaRpcClient} from '@subsquid/solana-stream'
import {TypeormDatabase} from '@subsquid/typeorm-store'
import * as pumpAmm from '../abi/pump-amm'
import {PumpAmmMigration} from '../model'

// First we create a DataSource - component,
// that defines where to get the data and what data should we get.
const dataSource = new DataSourceBuilder()
    .setGateway('https://v2.archive.subsquid.io/network/solana-mainnet')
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
            timestamp: true,
            slot: true,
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
        log: {
            message: true
        }
    })
    .addLog({
        where: {
            programId: [pumpAmm.programId],
            kind: ['data']
        },
        include: {
            transaction: true,
            instruction: true,
        }
    })
    .addInstruction({
        where: {
            programId: [pumpAmm.programId],
            d8: [pumpAmm.instructions.createPool.d8],
            isCommitted: true
        },
        include: {
            innerInstructions: true,
            transaction: true,
        }
    }).build()


// Configure the database
const database = new TypeormDatabase()


// Now we are ready to start data processing
run(dataSource, database, async ctx => {
    // Get all the blocks
    let blocks = ctx.blocks.map(augmentBlock)

    // Define our pump trades
    let migrations: PumpAmmMigration[] = []

    // Discriminator in base64
    const createPoolEventD8 = 'sTEM0qB2p3'

    for (let block of blocks) {
        for (let log of block.logs) {
            const ins = log.instruction!;
            const tx = ins.transaction!;

            // Filter checks 
            if (log.programId !== pumpAmm.programId) continue
            if (log.kind !== 'data') continue
            if (tx.err) continue

            switch (log.message.slice(0, 10)) {
                case createPoolEventD8:
                    try {
                        // Decode the create pool event
                        const createPoolEvent = pumpAmm.events.CreatePoolEvent.decodeData(
                            Buffer.from(log.message, 'base64')
                        );
                        
                        // Anyone can create a pool so we want to filter for pools that were most likely
                        // originally launched on pump.fun
                        if (createPoolEvent.quoteMint !== 'So11111111111111111111111111111111111111112') continue
                        if (createPoolEvent.baseAmountIn !== BigInt("206900000000000")) continue
                        if (createPoolEvent.poolBaseAmount !== BigInt("206900000000000")) continue
                        if (createPoolEvent.quoteAmountIn < BigInt("80000000000")) continue
                        if (createPoolEvent.poolQuoteAmount < BigInt("80000000000")) continue

                        // Get the signers of the transaction
                        const signers = tx.accountKeys.slice(0, tx.numRequiredSignatures);

                        console.log("found create pool event!: ", tx.signatures[0])

                        const migration = new PumpAmmMigration({
                            id: ins.id,
                            slot: block.header.slot,
                            signer: signers[0],
                            index: createPoolEvent.index,
                            creator: createPoolEvent.creator,
                            signature: tx.signatures[0],
                            timestamp: new Date(block.header.timestamp * 1000),
                            baseMint: createPoolEvent.baseMint,
                            quoteMint: createPoolEvent.quoteMint,
                            baseMintDecimals: createPoolEvent.baseMintDecimals,
                            quoteMintDecimals: createPoolEvent.quoteMintDecimals,
                            baseAmountIn: createPoolEvent.baseAmountIn,
                            quoteAmountIn: createPoolEvent.quoteAmountIn,
                            poolBaseAmount: createPoolEvent.poolBaseAmount,
                            poolQuoteAmount: createPoolEvent.poolQuoteAmount,
                            minimumLiquidity: Number(createPoolEvent.minimumLiquidity),
                            initialLiquidity: createPoolEvent.initialLiquidity,
                            lpTokenAmountOut: createPoolEvent.lpTokenAmountOut,
                            poolBump: createPoolEvent.poolBump,
                            pool: createPoolEvent.pool,
                            lpMint: createPoolEvent.lpMint,
                            userBaseTokenAccount: createPoolEvent.userBaseTokenAccount,
                            userQuoteTokenAccount: createPoolEvent.userQuoteTokenAccount,
                            coinCreator: createPoolEvent.coinCreator,
                        })

                        migrations.push(migration);
                    } catch (error) {
                        console.error(error)
                    }
                    break;

            }
        }
    }

    await ctx.store.insert(migrations)
})
