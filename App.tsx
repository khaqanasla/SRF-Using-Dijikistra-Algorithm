import React, { useState, useCallback, useMemo } from 'react';
import { INITIAL_GRAPH_DATA } from './constants';
import GraphVisualizer from './components/GraphVisualizer';
import { dijkstra } from './services/dijkstra';

const SelectIcon = () => (
    <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path>
    </svg>
);

const App = () => {
    const [graphData, setGraphData] = useState(INITIAL_GRAPH_DATA);
    const [startNode, setStartNode] = useState(null);
    const [endNode, setEndNode] = useState(null);
    
    const [result, setResult] = useState(null);
    const [visitedNodes, setVisitedNodes] = useState([]);
    const [isVisualizing, setIsVisualizing] = useState(false);
    const [error, setError] = useState(null);

    // State for adding a new node and its connection
    const [newNodeId, setNewNodeId] = useState('');
    const [linkTargetNode, setLinkTargetNode] = useState('');
    const [linkWeight, setLinkWeight] = useState('');
    
    // State for deleting a node
    const [nodeToDelete, setNodeToDelete] = useState('');

    const nodeOptions = useMemo(() => 
        graphData.nodes.map(node => (
            <option key={node.id} value={node.id}>
                Node {node.id}
            </option>
        )), [graphData.nodes]);

    const handleAddNode = useCallback(() => {
        if (!newNodeId) {
            setError('Please enter a name for the new node.');
            return;
        }
        if (graphData.nodes.some(node => node.id === newNodeId)) {
            setError('A node with this name already exists.');
            return;
        }
        if (!linkTargetNode) {
            setError('Please select a node to connect to.');
            return;
        }
        const weight = parseInt(linkWeight, 10);
        if (isNaN(weight) || weight <= 0) {
            setError('Please enter a valid, positive weight for the connection.');
            return;
        }
        if (newNodeId === linkTargetNode) {
            setError('A node cannot connect to itself.');
            return;
        }

        setError(null);
        const newNode = { id: newNodeId };
        const newLink = { source: newNodeId, target: linkTargetNode, weight: weight };

        setGraphData(prevData => ({
            nodes: [...prevData.nodes, newNode],
            links: [...prevData.links, newLink],
        }));
        
        setNewNodeId('');
        setLinkTargetNode('');
        setLinkWeight('');
    }, [newNodeId, linkTargetNode, linkWeight, graphData.nodes]);

    const handleDeleteNode = useCallback(() => {
        if (!nodeToDelete) {
            setError('Please select a node to delete.');
            return;
        }

        setError(null);

        setGraphData(prevData => {
            const newNodes = prevData.nodes.filter(node => node.id !== nodeToDelete);
            const newLinks = prevData.links.filter(
                link => link.source !== nodeToDelete && link.target !== nodeToDelete
            );
            return { nodes: newNodes, links: newLinks };
        });

        // Reset start/end nodes if they are deleted
        if (startNode === nodeToDelete) setStartNode(null);
        if (endNode === nodeToDelete) setEndNode(null);

        setNodeToDelete('');
        setResult(null);
        setVisitedNodes([]);

    }, [nodeToDelete, startNode, endNode]);

    const handleVisualize = useCallback(() => {
        if (!startNode || !endNode) {
            setError('Please select both a start and an end node.');
            return;
        }
        if (startNode === endNode) {
            setError('Start and end nodes cannot be the same.');
            return;
        }
        setError(null);
        setIsVisualizing(true);
        setResult(null);
        setVisitedNodes([]);

        const { path, distance, visitedNodesInOrder } = dijkstra(graphData, startNode, endNode);
        
        let i = 0;
        const interval = setInterval(() => {
            if (i < visitedNodesInOrder.length) {
                setVisitedNodes(prev => [...prev, visitedNodesInOrder[i]]);
                i++;
            } else {
                clearInterval(interval);
                setResult({ path, distance });
                if (path.length === 0) {
                    setError(`No path found from Node ${startNode} to Node ${endNode}.`);
                }
                setTimeout(() => setIsVisualizing(false), 500);
            }
        }, 50);

    }, [startNode, endNode, graphData]);

    const handleReset = useCallback(() => {
        setStartNode(null);
        setEndNode(null);
        setResult(null);
        setVisitedNodes([]);
        setIsVisualizing(false);
        setError(null);
    }, []);

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col p-4 md:p-6 lg:p-8 font-sans">
            <header className="mb-6 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-sky-400">Dijkstra's Algorithm Visualizer</h1>
                <p className="text-slate-400 mt-2 text-lg">Find the shortest path in a graph interactively.</p>
            </header>
            
            <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-[60vh] lg:h-auto">
                    <GraphVisualizer 
                        graphData={graphData}
                        path={result?.path || []}
                        visitedNodes={visitedNodes}
                        startNode={startNode}
                        endNode={endNode}
                    />
                </div>

                <div className="bg-slate-800 p-6 rounded-lg shadow-lg border border-slate-700 flex flex-col space-y-6 h-fit lg:sticky top-8">
                    <h2 className="text-2xl font-semibold text-slate-200 border-b border-slate-600 pb-3">Controls</h2>
                    
                    <div className="flex flex-col space-y-4">
                        <h3 className="text-lg font-semibold text-slate-300">Add Node & Connection</h3>
                        <div>
                            <label htmlFor="new-node" className="text-sm font-medium text-slate-400 block mb-1">New Node Name</label>
                            <input
                                id="new-node"
                                type="text"
                                value={newNodeId}
                                onChange={(e) => setNewNodeId(e.target.value.trim().toUpperCase())}
                                placeholder="e.g., J"
                                disabled={isVisualizing}
                                className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 disabled:opacity-50"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="link-target" className="text-sm font-medium text-slate-400 block mb-1">Connect To</label>
                                <div className="relative">
                                    <select 
                                        id="link-target"
                                        value={linkTargetNode || ''}
                                        onChange={(e) => setLinkTargetNode(e.target.value)}
                                        disabled={isVisualizing || graphData.nodes.length === 0}
                                        className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 appearance-none disabled:opacity-50"
                                    >
                                        <option value="" disabled>Select node</option>
                                        {nodeOptions}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2"><SelectIcon /></div>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="link-weight" className="text-sm font-medium text-slate-400 block mb-1">Weight</label>
                                <input
                                    id="link-weight"
                                    type="number"
                                    value={linkWeight}
                                    onChange={(e) => setLinkWeight(e.target.value)}
                                    placeholder="e.g., 5"
                                    min="1"
                                    disabled={isVisualizing}
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 disabled:opacity-50"
                                />
                            </div>
                        </div>
                        
                        <button
                            onClick={handleAddNode}
                            disabled={isVisualizing || !newNodeId || !linkTargetNode || !linkWeight}
                            className="w-full px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed"
                        >
                            Add Node
                        </button>
                    </div>
                    
                    <div className="border-t border-slate-700 pt-4 flex flex-col space-y-4">
                        <h3 className="text-lg font-semibold text-slate-300">Delete Node</h3>
                        <div className="relative">
                            <label htmlFor="delete-node" className="sr-only">Node to delete</label>
                             <select 
                                id="delete-node"
                                value={nodeToDelete || ''}
                                onChange={(e) => setNodeToDelete(e.target.value)}
                                disabled={isVisualizing || graphData.nodes.length === 0}
                                className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 appearance-none disabled:opacity-50"
                            >
                                <option value="" disabled>Select node to delete</option>
                                {nodeOptions}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2"><SelectIcon /></div>
                        </div>
                        <button
                            onClick={handleDeleteNode}
                            disabled={isVisualizing || !nodeToDelete}
                            className="w-full px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-slate-600 disabled:cursor-not-allowed"
                        >
                            Delete Node
                        </button>
                    </div>

                    <div className="border-t border-slate-700"></div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col space-y-2">
                            <label htmlFor="start-node" className="text-sm font-medium text-slate-400">Start Node</label>
                            <div className="relative">
                                <select 
                                    id="start-node"
                                    value={startNode || ''}
                                    onChange={(e) => setStartNode(e.target.value)}
                                    disabled={isVisualizing}
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 appearance-none disabled:opacity-50"
                                >
                                    <option value="" disabled>Select start</option>
                                    {nodeOptions}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2"><SelectIcon /></div>
                            </div>
                        </div>

                        <div className="flex flex-col space-y-2">
                            <label htmlFor="end-node" className="text-sm font-medium text-slate-400">End Node</label>
                            <div className="relative">
                                <select 
                                    id="end-node"
                                    value={endNode || ''}
                                    onChange={(e) => setEndNode(e.target.value)}
                                    disabled={isVisualizing}
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 appearance-none disabled:opacity-50"
                                >
                                    <option value="" disabled>Select end</option>
                                    {nodeOptions}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2"><SelectIcon /></div>
                            </div>
                        </div>
                    </div>

                    {error && <p className="text-sm text-red-400 bg-red-900/50 p-3 rounded-md">{error}</p>}
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button
                            onClick={handleVisualize}
                            disabled={isVisualizing || !startNode || !endNode}
                            className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
                        >
                            {isVisualizing ? 'Visualizing...' : 'Find Shortest Path'}
                        </button>
                        <button
                            onClick={handleReset}
                            disabled={isVisualizing}
                            className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-slate-600 text-base font-medium rounded-md shadow-sm text-slate-300 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 transition-colors"
                        >
                            Reset
                        </button>
                    </div>

                    <div className="border-t border-slate-700 pt-4">
                        <h3 className="text-xl font-semibold text-slate-200 mb-3">Results</h3>
                        {result ? (
                             result.path.length > 0 ? (
                                <div className="space-y-4 bg-slate-700/50 p-4 rounded-md">
                                    <div>
                                        <p className="text-sm text-slate-400">Total Distance</p>
                                        <p className="text-2xl font-bold text-emerald-400">{result.distance}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-400">Shortest Path</p>
                                        <p className="text-lg font-mono text-emerald-400 break-words">
                                            {result.path.join(' → ')}
                                        </p>
                                    </div>
                                </div>
                            ) : null
                        ) : (
                            <p className="text-slate-500 text-center py-4">Select nodes and visualize to see the results.</p>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;