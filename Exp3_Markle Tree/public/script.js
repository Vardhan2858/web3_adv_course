/*
========================================================
MERKLE TREE IMPLEMENTATION
========================================================
*/


/*
========================================================
SHA-256 FUNCTION
========================================================
*/

async function sha256(data) {

    const encoder =
        new TextEncoder();


    const encodedData =
        encoder.encode(data);


    const hashBuffer =
        await crypto.subtle.digest(
            "SHA-256",
            encodedData
        );


    const hashArray =
        Array.from(
            new Uint8Array(hashBuffer)
        );


    return hashArray
        .map(byte =>
            byte
                .toString(16)
                .padStart(2, "0")
        )
        .join("");
}


/*
========================================================
ADD TRANSACTION INPUT
========================================================
*/

function addTransaction() {

    const container =
        document.getElementById(
            "transactionContainer"
        );


    const transactionCount =
        document.querySelectorAll(
            ".transaction"
        ).length + 1;


    const row =
        document.createElement("div");


    row.className =
        "transaction-row";


    row.innerHTML = `

        <input
            type="text"
            class="transaction"
            placeholder="Transaction ${transactionCount}"
        >

    `;


    container.appendChild(row);
}


/*
========================================================
GENERATE MERKLE TREE
========================================================
*/

async function generateMerkleTree() {

    const inputs =
        document.querySelectorAll(
            ".transaction"
        );


    let transactions = [];


    inputs.forEach(input => {

        const value =
            input.value.trim();


        if (value !== "") {

            transactions.push(value);
        }

    });


    /*
    ----------------------------------------
    Validate transaction input
    ----------------------------------------
    */

    if (transactions.length < 2) {

        showMessage(
            "Please enter at least two transactions.",
            false
        );

        return;
    }


    showMessage(
        "Merkle Tree generated successfully.",
        true
    );


    /*
    ----------------------------------------
    Calculate transaction hashes
    ----------------------------------------
    */

    let leafNodes = [];


    for (
        let i = 0;
        i < transactions.length;
        i++
    ) {

        const hash =
            await sha256(
                transactions[i]
            );


        leafNodes.push({

            hash: hash,

            transaction:
                transactions[i],

            type:
                "leaf"

        });

    }


    /*
    ----------------------------------------
    Store complete tree
    ----------------------------------------
    */

    let treeLevels = [];


    treeLevels.push(
        leafNodes
    );


    let currentLevel =
        leafNodes;


    /*
    ----------------------------------------
    Build tree until one root remains
    ----------------------------------------
    */

    while (
        currentLevel.length > 1
    ) {


        /*
        If number of hashes is odd,
        duplicate the last node
        */

        if (
            currentLevel.length % 2 !== 0
        ) {

            const lastNode =
                currentLevel[
                    currentLevel.length - 1
                ];


            currentLevel =
                [
                    ...currentLevel,

                    {
                        hash:
                            lastNode.hash,

                        transaction:
                            lastNode.transaction,

                        type:
                            "duplicate"
                    }
                ];
        }


        let nextLevel = [];


        /*
        Combine pairs of hashes
        */

        for (
            let i = 0;
            i < currentLevel.length;
            i += 2
        ) {

            const leftHash =
                currentLevel[i].hash;


            const rightHash =
                currentLevel[i + 1].hash;


            /*
            Concatenate left + right hashes
            */

            const combinedHash =
                leftHash +
                rightHash;


            /*
            Hash combined value
            */

            const parentHash =
                await sha256(
                    combinedHash
                );


            nextLevel.push({

                hash:
                    parentHash,

                left:
                    leftHash,

                right:
                    rightHash,

                type:
                    "parent"

            });

        }


        treeLevels.push(
            nextLevel
        );


        currentLevel =
            nextLevel;
    }


    /*
    ----------------------------------------
    Merkle Root
    ----------------------------------------
    */

    const merkleRoot =
        currentLevel[0].hash;


    document.getElementById(
        "merkleRoot"
    ).innerText =
        merkleRoot;


    document.getElementById(
        "rootSection"
    ).style.display =
        "block";


    /*
    ----------------------------------------
    Display Tree
    ----------------------------------------
    */

    displayTree(
        treeLevels
    );


    /*
    ----------------------------------------
    Display Details
    ----------------------------------------
    */

    displayHashDetails(
        transactions,
        leafNodes,
        treeLevels
    );

}


/*
========================================================
DISPLAY TREE VISUALIZATION
========================================================
*/

function displayTree(
    treeLevels
) {

    const container =
        document.getElementById(
            "treeContainer"
        );


    container.innerHTML = "";


    /*
    Reverse levels so root is displayed
    at the top and transactions at bottom
    */

    const reversedLevels =
        [...treeLevels].reverse();


    reversedLevels.forEach(
        (level, levelIndex) => {


            const levelDiv =
                document.createElement(
                    "div"
                );


            levelDiv.className =
                "tree-level";


            level.forEach(
                (node, nodeIndex) => {


                    const nodeDiv =
                        document.createElement(
                            "div"
                        );


                    let nodeClass =
                        "tree-node";


                    /*
                    Root Node
                    */

                    if (
                        levelIndex === 0
                    ) {

                        nodeClass +=
                            " root-node";

                    }


                    /*
                    Leaf Node
                    */

                    if (
                        levelIndex ===
                        reversedLevels.length - 1
                    ) {

                        nodeClass +=
                            " leaf-node";

                    }


                    nodeDiv.className =
                        nodeClass;


                    let title;


                    if (
                        levelIndex === 0
                    ) {

                        title =
                            "Merkle Root";

                    }

                    else if (
                        levelIndex ===
                        reversedLevels.length - 1
                    ) {

                        title =
                            `Transaction ${nodeIndex + 1}`;

                    }

                    else {

                        title =
                            `Parent Hash ${nodeIndex + 1}`;

                    }


                    let transactionText =
                        "";


                    if (
                        node.transaction
                    ) {

                        transactionText = `

                            <div class="transaction-text">
                                ${escapeHtml(
                                    node.transaction
                                )}
                            </div>

                        `;

                    }


                    nodeDiv.innerHTML = `

                        <div class="node-title">
                            ${title}
                        </div>

                        ${transactionText}

                        <div class="node-hash">
                            ${node.hash}
                        </div>

                    `;


                    levelDiv.appendChild(
                        nodeDiv
                    );

                }
            );


            container.appendChild(
                levelDiv
            );

        }
    );


    document.getElementById(
        "treeSection"
    ).style.display =
        "block";
}


/*
========================================================
DISPLAY HASH DETAILS
========================================================
*/

function displayHashDetails(
    transactions,
    leafNodes,
    treeLevels
) {

    const detailsDiv =
        document.getElementById(
            "hashDetails"
        );


    detailsDiv.innerHTML = "";


    /*
    ----------------------------------------
    Transaction Hashes
    ----------------------------------------
    */

    transactions.forEach(
        (transaction, index) => {


            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "hash-card";


            card.innerHTML = `

                <h3>
                    Transaction ${index + 1}
                </h3>

                <p>
                    <strong>
                        Transaction Data:
                    </strong>

                    ${escapeHtml(
                        transaction
                    )}
                </p>

                <p>
                    <strong>
                        SHA-256 Hash:
                    </strong>
                </p>

                <div class="hash-value">
                    ${leafNodes[index].hash}
                </div>

            `;


            detailsDiv.appendChild(
                card
            );

        }
    );


    /*
    ----------------------------------------
    Parent Hash Information
    ----------------------------------------
    */

    for (
        let level = 1;
        level < treeLevels.length;
        level++
    ) {

        treeLevels[level].forEach(
            (node, index) => {


                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "hash-card";


                const isRoot =
                    level ===
                    treeLevels.length - 1;


                card.innerHTML = `

                    <h3>

                        ${
                            isRoot
                            ? "Merkle Root"
                            : `Level ${level} Parent ${index + 1}`
                        }

                    </h3>

                    <p>
                        <strong>
                            Left Hash:
                        </strong>
                    </p>

                    <div class="hash-value">
                        ${node.left}
                    </div>

                    <p>
                        <strong>
                            Right Hash:
                        </strong>
                    </p>

                    <div class="hash-value">
                        ${node.right}
                    </div>

                    <p>
                        <strong>
                            Parent Hash:
                        </strong>
                    </p>

                    <div class="hash-value">
                        ${node.hash}
                    </div>

                `;


                detailsDiv.appendChild(
                    card
                );

            }
        );
    }


    document.getElementById(
        "detailsSection"
    ).style.display =
        "block";
}


/*
========================================================
SHOW MESSAGE
========================================================
*/

function showMessage(
    message,
    success
) {

    const messageDiv =
        document.getElementById(
            "message"
        );


    messageDiv.innerText =
        message;


    if (success) {

        messageDiv.className =
            "success";

    }

    else {

        messageDiv.className =
            "error";

    }
}


/*
========================================================
CLEAR ALL
========================================================
*/

function clearAll() {

    document.getElementById(
        "transactionContainer"
    ).innerHTML = `

        <div class="transaction-row">

            <input
                type="text"
                class="transaction"
                placeholder="Transaction 1"
            >

        </div>


        <div class="transaction-row">

            <input
                type="text"
                class="transaction"
                placeholder="Transaction 2"
            >

        </div>

    `;


    document.getElementById(
        "rootSection"
    ).style.display =
        "none";


    document.getElementById(
        "treeSection"
    ).style.display =
        "none";


    document.getElementById(
        "detailsSection"
    ).style.display =
        "none";


    document.getElementById(
        "message"
    ).style.display =
        "none";
}


/*
========================================================
ESCAPE HTML
========================================================
*/

function escapeHtml(text) {

    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}